import { Request, Response } from 'express'
import { ApiResponse } from '../types/ApiResponse'
import { Icons } from '../utils/icons'
import { getDatabase } from '../database/Database'
import { invalidateCache } from '../middleware/cache'

interface Collection {
  id: string
  name: string
  description?: string
  userId: string
  items: CollectionItem[]
  isPublic: boolean
  createdAt: string
  updatedAt: string
  stats: {
    itemCount: number
    totalViews: number
    lastAccessed?: string
  }
}

interface CollectionItem {
  id: string
  originalPostId: string
  sourceApi: string
  fileUrl: string
  previewUrl: string
  sampleUrl?: string
  width: number
  height: number
  fileExt: string
  rating: string
  score: number
  tagsGeneral: string[]
  tagsArtist: string[]
  tagsCharacter: string[]
  tagsCopyright: string[]
  tagsSpecies: string[]
  tagsMeta: string[]
  personalTags: string[]
  notes?: string
  position: number
  addedAt: string
}

export class CollectionsController {
  private get db() {
    return getDatabase()
  }


  public getUserCollections = async (req: Request, res: Response): Promise<void> => {
    console.log('🔍 [BACKEND] getUserCollections ENTRY - raw params:', req.params)
    console.log('🔍 [BACKEND] getUserCollections ENTRY - raw query:', req.query)
    
    try {
      const userId = req.params.userId
      const limit = parseInt(req.query.limit as string) || 20

      console.log('🔍 [BACKEND] getUserCollections called for userId:', userId)
      console.log('🔍 [BACKEND] Database instance:', !!this.db)

      // OPTIMIZED: Consolidate multiple "Bookmarks" collections (only if needed)
      console.log('🔧 [BACKEND] Checking for multiple Bookmarks collections for user:', userId)
      
      // First find all "Bookmarks" collections for this user
      const bookmarksCollections = await this.db.all<any>(
        'SELECT * FROM collections WHERE user_id = ? AND name = ? ORDER BY created_at ASC',
        [userId, 'Bookmarks']
      )
      
      console.log('🔧 [BACKEND] Found', bookmarksCollections.length, 'Bookmarks collections')
      
      // Only consolidate if there are multiple collections AND they have items
      if (bookmarksCollections.length > 1) {
        const primaryCollection = bookmarksCollections[0] // Keep the oldest one
        const duplicateCollections = bookmarksCollections.slice(1)
        
        console.log('🔧 [BACKEND] Starting consolidation - keeping primary collection:', primaryCollection.id)
        
        for (const dupCollection of duplicateCollections) {
          try {
            // Get all items from the duplicate collection
            const itemsToMove = await this.db.all<any>(
              'SELECT * FROM collection_items WHERE collection_id = ?',
              [dupCollection.id]
            )
            
            console.log('🔧 [BACKEND] Collection', dupCollection.id, 'has', itemsToMove.length, 'items to process')
            
            if (itemsToMove.length > 0) {
              // Check each item individually to avoid duplicates
              for (const item of itemsToMove) {
                const existingItem = await this.db.get<any>(
                  'SELECT id FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
                  [primaryCollection.id, item.original_post_id, item.source_api]
                )
                
                if (!existingItem) {
                  // Move item to primary collection (safe to move, no duplicate)
                  await this.db.run(
                    'UPDATE collection_items SET collection_id = ? WHERE id = ?',
                    [primaryCollection.id, item.id]
                  )
                  console.log('🔧 [BACKEND] Moved item', item.original_post_id, 'to primary collection')
                } else {
                  // Item already exists in primary, delete from duplicate
                  await this.db.run('DELETE FROM collection_items WHERE id = ?', [item.id])
                  console.log('🔧 [BACKEND] Deleted duplicate item', item.original_post_id, 'from', dupCollection.id)
                }
              }
            }
            
            // Delete the empty duplicate collection
            await this.db.run('DELETE FROM collections WHERE id = ?', [dupCollection.id])
            console.log('🔧 [BACKEND] Deleted duplicate collection:', dupCollection.id)
            
          } catch (consolidationError) {
            console.error('🚨 [BACKEND] Error consolidating collection:', dupCollection.id, consolidationError)
          }
        }
        
        // Update item count for primary collection
        const itemCount = await this.db.get<any>(
          'SELECT COUNT(*) as count FROM collection_items WHERE collection_id = ?',
          [primaryCollection.id]
        )
        await this.db.run(
          'UPDATE collections SET item_count = ? WHERE id = ?',
          [itemCount.count, primaryCollection.id]
        )
        console.log('🔧 [BACKEND] Updated primary collection item count to:', itemCount.count)
      }

      // Get all collections from database (after consolidation)
      // Note: MySQL doesn't support LIMIT with prepared statements the same way
      const collections = await this.db.all<any>(
        `SELECT * FROM collections WHERE user_id = ? ORDER BY created_at DESC LIMIT ${limit}`,
        [userId]
      )
      
      console.log('🔍 [BACKEND] Found', collections.length, 'collections for user:', userId)
      if (collections.length > 0) {
        console.log('🔍 [BACKEND] Collection names:', collections.map(c => c.name))
        console.log('🔍 [BACKEND] Collection details:', collections.map(c => ({ 
          id: c.id, 
          name: c.name, 
          item_count: c.item_count, 
          created_at: c.created_at 
        })))
      }

      // For each collection, get its items
      const userCollections = await Promise.all(collections.map(async (dbCollection: any) => {
        console.log('🔍 [BACKEND] Getting items for collection:', dbCollection.name, 'ID:', dbCollection.id)
        const items = await this.db.all<any>(
          'SELECT * FROM collection_items WHERE collection_id = ? ORDER BY position ASC LIMIT 50',
          [dbCollection.id]
        )
        console.log('🔍 [BACKEND] Found', items.length, 'items in collection', dbCollection.name)
        if (items.length > 0) {
          console.log('🔍 [BACKEND] First few items:', items.map(i => ({ 
            id: i.id, 
            original_post_id: i.original_post_id, 
            source_api: i.source_api,
            position: i.position
          })))
        }

        const formattedItems = items.map((item: any) => {
          // Helper function to safely parse JSONB fields (PostgreSQL returns them as objects, SQLite as strings)
          const safeParseJsonb = (field: any): any[] => {
            if (!field) return []
            if (Array.isArray(field)) return field
            if (typeof field === 'string') {
              try {
                return JSON.parse(field)
              } catch {
                return []
              }
            }
            return Array.isArray(field) ? field : []
          }

          const tagsGeneral = safeParseJsonb(item.tags_general)
          const tagsArtist = safeParseJsonb(item.tags_artist)
          const tagsCharacter = safeParseJsonb(item.tags_character)
          const tagsCopyright = safeParseJsonb(item.tags_copyright)
          const tagsSpecies = safeParseJsonb(item.tags_species)
          const tagsMeta = safeParseJsonb(item.tags_meta)
          
          // Combine all tag categories into a single tags array for frontend compatibility
          const allTags = [...tagsGeneral, ...tagsArtist, ...tagsCharacter, ...tagsCopyright, ...tagsSpecies, ...tagsMeta]
          
          return {
            id: item.id,
            postId: item.original_post_id,
            title: `Post ${item.original_post_id}`,
            thumbnailUrl: item.preview_url,
            source: item.source_api,
            tags: allTags,
            rating: item.rating,
            addedAt: item.added_at,
            // Also include detailed structure for advanced usage
            originalPostId: item.original_post_id,
            sourceApi: item.source_api,
            fileUrl: item.file_url,
            previewUrl: item.preview_url,
            sampleUrl: item.sample_url,
            width: item.width,
            height: item.height,
            fileExt: item.file_ext,
            score: item.score,
            tagsGeneral,
            tagsArtist,
            tagsCharacter,
            tagsCopyright,
            tagsSpecies,
            tagsMeta,
            personalTags: Array.isArray(item.personal_tags) ? item.personal_tags : (item.personal_tags ? JSON.parse(item.personal_tags) : []),
            notes: item.notes || '',
            position: item.position
          }
        })

        return {
          id: dbCollection.id,
          name: dbCollection.name,
          description: dbCollection.description,
          userId: dbCollection.user_id,
          items: formattedItems,
          isPublic: dbCollection.is_public,
          createdAt: dbCollection.created_at,
          updatedAt: dbCollection.updated_at,
          stats: {
            itemCount: dbCollection.item_count || 0,
            totalViews: 0,
            lastAccessed: dbCollection.updated_at
          }
        }
      }))

      console.log('🔍 [BACKEND] Formatted', userCollections.length, 'collections for response')
      if (userCollections.length > 0) {
        console.log('🔍 [BACKEND] First collection details:', JSON.stringify({
          name: userCollections[0].name,
          id: userCollections[0].id,
          itemCount: userCollections[0].items.length
        }, null, 2))
      }

      // ⚡ ANTI-CACHE HEADERS: Force fresh data every time
      res.set({
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'X-Fresh-Data': Date.now().toString()
      })

      res.json({
        success: true,
        data: userCollections,
        pagination: {
          page: 1,
          limit,
          total: userCollections.length,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          startIndex: 0,
          endIndex: userCollections.length - 1,
          firstPage: 1,
          lastPage: 1
        },
        meta: {
          userId,
          totalCollections: userCollections.length,
          curatorLevel: 'Gallery Curator'
        }
      } as ApiResponse<Collection[]>)

    } catch (error) {
      console.error('Error getting user collections:', error)
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection library temporarily offline.'
      } as ApiResponse<null>)
    }
  }

  public createCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, description, isPublic = false } = req.body
      const userId = (req as any).user?.id  // Get userId from authenticated token

      console.log('🔍 [BACKEND] createCollection called:', { name, userId, description, isPublic })
      console.log('🔍 [BACKEND] Full user object:', (req as any).user)
      console.log('🔍 [BACKEND] req.userId:', (req as any).userId)

      const collectionId = `col_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

      console.log('🔍 [BACKEND] Creating collection with ID:', collectionId)

      // Insert into database
      const dbResult = await this.db.run(
        'INSERT INTO collections (id, name, description, user_id, is_public, item_count) VALUES (?, ?, ?, ?, ?, ?)',
        [collectionId, name, description || null, userId, isPublic, 0]
      )

      console.log('🔍 [BACKEND] Database insertion result:', dbResult)
      console.log('🔍 [BACKEND] Collection created successfully with params:', {
        collectionId, name, description, userId, isPublic
      })

      const newCollection: Collection = {
        id: collectionId,
        name,
        description,
        userId,
        items: [],
        isPublic,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        stats: {
          itemCount: 0,
          totalViews: 0
        }
      }

      res.status(201).json({
        success: true,
        data: newCollection,
        meta: {
          collectionCreated: true,
          curatorBadge: 'Collection Creator',
          nextSteps: ['Add your favorite artworks', 'Organize with personal tags', 'Share with the community']
        }
      } as ApiResponse<Collection>)

    } catch (error) {
      console.error('Error creating collection:', error)
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection creation service error.'
      } as ApiResponse<null>)
    }
  }

  public getCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      
      const dbCollection = await this.db.get<any>(
        'SELECT * FROM collections WHERE id = ?',
        [collectionId]
      )

      if (!dbCollection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found in archives.'
        } as ApiResponse<null>)
        return
      }

      // Get collection items
      const items = await this.db.all<any>(
        'SELECT * FROM collection_items WHERE collection_id = ? ORDER BY position ASC',
        [collectionId]
      )

      const formattedItems = items.map((item: any) => {
        const tagsGeneral = Array.isArray(item.tags_general) ? item.tags_general : (item.tags_general ? JSON.parse(item.tags_general) : [])
        const tagsArtist = Array.isArray(item.tags_artist) ? item.tags_artist : (item.tags_artist ? JSON.parse(item.tags_artist) : [])
        const tagsCharacter = Array.isArray(item.tags_character) ? item.tags_character : (item.tags_character ? JSON.parse(item.tags_character) : [])
        const tagsCopyright = Array.isArray(item.tags_copyright) ? item.tags_copyright : (item.tags_copyright ? JSON.parse(item.tags_copyright) : [])
        const tagsSpecies = Array.isArray(item.tags_species) ? item.tags_species : (item.tags_species ? JSON.parse(item.tags_species) : [])
        const tagsMeta = Array.isArray(item.tags_meta) ? item.tags_meta : (item.tags_meta ? JSON.parse(item.tags_meta) : [])
        
        // Combine all tag categories into a single tags array for frontend compatibility
        const allTags = [...tagsGeneral, ...tagsArtist, ...tagsCharacter, ...tagsCopyright, ...tagsSpecies, ...tagsMeta]
        
        return {
          id: item.id,
          postId: item.original_post_id,
          title: `Post ${item.original_post_id}`,
          thumbnailUrl: item.preview_url,
          source: item.source_api,
          tags: allTags,
          rating: item.rating,
          addedAt: item.added_at,
          // Also include detailed structure for advanced usage
          originalPostId: item.original_post_id,
          sourceApi: item.source_api,
          fileUrl: item.file_url,
          previewUrl: item.preview_url,
          sampleUrl: item.sample_url,
          width: item.width,
          height: item.height,
          fileExt: item.file_ext,
          score: item.score,
          tagsGeneral,
          tagsArtist,
          tagsCharacter,
          tagsCopyright,
          tagsSpecies,
          tagsMeta,
          personalTags: Array.isArray(item.personal_tags) ? item.personal_tags : (item.personal_tags ? JSON.parse(item.personal_tags) : []),
          notes: item.notes || '',
          position: item.position
        }
      })

      const collection: Collection = {
        id: dbCollection.id,
        name: dbCollection.name,
        description: dbCollection.description,
        userId: dbCollection.user_id,
        items: formattedItems,
        isPublic: dbCollection.is_public,
        createdAt: dbCollection.created_at,
        updatedAt: dbCollection.updated_at,
        stats: {
          itemCount: dbCollection.item_count || 0,
          totalViews: 1,
          lastAccessed: new Date().toISOString()
        }
      }

      res.json({
        success: true,
        data: collection,
        meta: {
          collectionId,
          isOwner: false,
          canEdit: false,
          socialSharing: collection.isPublic,
          engagement: 'View count updated'
        }
      } as ApiResponse<Collection>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection viewer service error.'
      } as ApiResponse<null>)
    }
  }

  public updateCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      
      const collection = await this.db.get<any>(
        'SELECT * FROM collections WHERE id = ?',
        [collectionId]
      )

      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found for editing.'
        } as ApiResponse<null>)
        return
      }

      const updates = req.body
      const allowedUpdates = ['name', 'description', 'is_public']
      const updateFields = Object.keys(updates).filter(key => allowedUpdates.includes(key))
      
      if (updateFields.length === 0) {
        res.status(400).json({
          success: false,
          error: '[FOLDER] No valid updates provided.'
        } as ApiResponse<null>)
        return
      }

      // Build dynamic update query
      const setClause = updateFields.map(field => `${field} = ?`).join(', ')
      const values = updateFields.map(field => updates[field])
      values.push(collectionId)

      await this.db.run(
        `UPDATE collections SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        values
      )

      // Get the updated collection
      const updatedCollection = await this.db.get<any>(
        'SELECT * FROM collections WHERE id = ?',
        [collectionId]
      )

      const formattedCollection: Collection = {
        id: updatedCollection.id,
        name: updatedCollection.name,
        description: updatedCollection.description,
        userId: updatedCollection.user_id,
        items: [],
        isPublic: updatedCollection.is_public,
        createdAt: updatedCollection.created_at,
        updatedAt: updatedCollection.updated_at,
        stats: {
          itemCount: updatedCollection.item_count || 0,
          totalViews: 0
        }
      }

      res.json({
        success: true,
        data: formattedCollection,
        meta: {
          collectionUpdated: true,
          changesApplied: updateFields,
          editorBadge: 'Collection Editor'
        }
      } as ApiResponse<Collection>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection editor temporarily unavailable.'
      } as ApiResponse<null>)
    }
  }

  public deleteCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      
      const collection = await this.db.get<any>(
        'SELECT * FROM collections WHERE id = ?',
        [collectionId]
      )

      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found for deletion.'
        } as ApiResponse<null>)
        return
      }

      // Delete collection items first (foreign key constraint)
      await this.db.run('DELETE FROM collection_items WHERE collection_id = ?', [collectionId])
      
      // Then delete the collection
      await this.db.run('DELETE FROM collections WHERE id = ?', [collectionId])

      res.json({
        success: true,
        data: null,
        meta: {
          collectionDeleted: true,
          itemsRemoved: collection.item_count || 0,
          farewell: 'Collection successfully archived'
        }
      } as ApiResponse<null>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[DEL] Collection removal service offline.'
      } as ApiResponse<null>)
    }
  }

  public addToCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      const { personalTags = [], notes = '', postData, source } = req.body

      console.log('🔖 [BACKEND] addToCollection called with:', { collectionId, source, postDataKeys: Object.keys(postData || {}) })

      if (!postData) {
        res.status(400).json({
          success: false,
          error: '[FOLDER] Post data is required to save complete bookmark.'
        } as ApiResponse<null>)
        return
      }

      if (!source) {
        res.status(400).json({
          success: false,
          error: '[FOLDER] Source is required to save complete bookmark.'
        } as ApiResponse<null>)
        return
      }

      // Check if collection exists
      const collection = await this.db.get<any>(
        'SELECT * FROM collections WHERE id = ?',
        [collectionId]
      )
      
      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found.'
        } as ApiResponse<null>)
        return
      }

      // Check if item already exists in collection (using new schema)
      const existingItem = await this.db.get<any>(
        'SELECT * FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
        [collectionId, postData.id.toString(), source]
      )
      
      console.log('🔖 [BACKEND] Existing item check:', existingItem)
      
      if (existingItem) {
        res.status(409).json({
          success: false,
          error: '[FOLDER] Artwork already exists in collection.'
        } as ApiResponse<null>)
        return
      }

      // Get current item count to determine position
      const itemCount = await this.db.get<any>(
        'SELECT COUNT(*) as count FROM collection_items WHERE collection_id = ?',
        [collectionId]
      )

      const itemId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      console.log('🔖 [BACKEND] About to insert item:', { itemId, collectionId, position: itemCount.count })
      
      // Extract and normalize post data from different APIs
      const {
        id: originalPostId,
        file_url,
        preview_url,
        sample_url,
        width = 800,
        height = 600,
        file_ext = 'jpg',
        rating = 'safe',
        score = 0,
        tag_categories = {},
        tags = []
      } = postData

      console.log('🔖 [BACKEND] Normalized post data:', {
        originalPostId,
        file_url,
        preview_url,
        rating,
        tagCategoriesKeys: Object.keys(tag_categories)
      })

      // Extract tag categories (handle both API formats) - use objects directly for JSONB
      const tagsGeneral = tag_categories.general || tags || []
      const tagsArtist = tag_categories.artist || []
      const tagsCharacter = tag_categories.character || []
      const tagsCopyright = tag_categories.copyright || []
      const tagsSpecies = tag_categories.species || []
      const tagsMeta = tag_categories.meta || []

      // Insert the new item with unified structure (MySQL auto-increment)
      await this.db.run(`
        INSERT INTO collection_items (
          collection_id, original_post_id, source_api,
          file_url, preview_url, sample_url,
          width, height, file_ext, rating, score,
          tags_general, tags_artist, tags_character, tags_copyright, tags_species, tags_meta,
          personal_tags, notes, position
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        collectionId,
        originalPostId.toString(),
        source,
        file_url,
        preview_url,
        sample_url || file_url,
        width,
        height,
        file_ext,
        rating,
        score,
        JSON.stringify(tagsGeneral),
        JSON.stringify(tagsArtist),
        JSON.stringify(tagsCharacter),
        JSON.stringify(tagsCopyright),
        JSON.stringify(tagsSpecies),
        JSON.stringify(tagsMeta),
        JSON.stringify(personalTags),
        notes || '',
        itemCount.count
      ])
      
      console.log('🔖 [BACKEND] Item inserted successfully - Post ID:', originalPostId, 'Source:', source)
      
      // Verify item was actually inserted
      const insertedItem = await this.db.get<any>(
        'SELECT * FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
        [collectionId, originalPostId.toString(), source]
      )
      console.log('🔖 [BACKEND] Verification - Item in DB:', insertedItem ? 'YES' : 'NO')
      if (insertedItem) {
        console.log('🔖 [BACKEND] Verification - Item ID:', insertedItem.id, 'Position:', insertedItem.position)
      }

      // Update collection item count
      console.log('🔖 [BACKEND] Updating collection item count for collection:', collectionId)
      await this.db.run(
        'UPDATE collections SET item_count = item_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [collectionId]
      )
      
      // Verify collection count was updated
      const updatedCollection = await this.db.get<any>(
        'SELECT item_count FROM collections WHERE id = ?',
        [collectionId]
      )
      console.log('🔖 [BACKEND] Collection item count after update:', updatedCollection?.item_count)

      const newItem: CollectionItem = {
        id: itemId,
        originalPostId: originalPostId.toString(),
        sourceApi: source,
        fileUrl: file_url,
        previewUrl: preview_url,
        sampleUrl: sample_url || file_url,
        width,
        height,
        fileExt: file_ext,
        rating,
        score,
        tagsGeneral: tag_categories.general || tags || [],
        tagsArtist: tag_categories.artist || [],
        tagsCharacter: tag_categories.character || [],
        tagsCopyright: tag_categories.copyright || [],
        tagsSpecies: tag_categories.species || [],
        tagsMeta: tag_categories.meta || [],
        personalTags,
        notes: notes || '',
        position: itemCount.count,
        addedAt: new Date().toISOString()
      }

      // ✅ CACHE INVALIDATION: Clear user collections cache so bookmarks appear immediately
      console.log('🧹 [BACKEND] Invalidating user collections cache for userId:', collection.user_id)
      const clearedKeys = invalidateCache(`user/${collection.user_id}`)
      console.log('🧹 [BACKEND] Cleared cache keys:', clearedKeys)

      res.status(201).json({
        success: true,
        data: newItem,
        meta: {
          itemAdded: true,
          collectionSize: itemCount.count + 1,
          curatorAchievement: 'Art Collector',
          postDataCached: true,
          cacheInfo: `Complete post data cached from ${source}`
        }
      } as ApiResponse<CollectionItem>)

    } catch (error) {
      console.error('🚨 [BACKEND] Error in addToCollection:', error)
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection organizer service error.'
      } as ApiResponse<null>)
    }
  }

  public removeFromCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      const { originalPostId, sourceApi } = req.body

      if (!originalPostId || !sourceApi) {
        res.status(400).json({
          success: false,
          error: '[FOLDER] originalPostId and sourceApi are required.'
        } as ApiResponse<null>)
        return
      }

      const collection = await this.db.get<any>(
        'SELECT * FROM collections WHERE id = ?',
        [collectionId]
      )
      
      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found.'
        } as ApiResponse<null>)
        return
      }

      const item = await this.db.get<any>(
        'SELECT * FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
        [collectionId, originalPostId.toString(), sourceApi]
      )
      
      if (!item) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Item not found in collection.'
        } as ApiResponse<null>)
        return
      }

      // Delete the item
      await this.db.run(
        'DELETE FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
        [collectionId, originalPostId.toString(), sourceApi]
      )
      
      // Update positions for remaining items
      await this.db.run(
        'UPDATE collection_items SET position = position - 1 WHERE collection_id = ? AND position > ?',
        [collectionId, item.position]
      )

      // Update collection item count
      await this.db.run(
        'UPDATE collections SET item_count = item_count - 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [collectionId]
      )

      const updatedCollection = await this.db.get<any>(
        'SELECT * FROM collections WHERE id = ?',
        [collectionId]
      )

      // ✅ CACHE INVALIDATION: Clear user collections cache so bookmarks reflect removal immediately
      console.log('🧹 [BACKEND] Invalidating user collections cache for userId:', collection.user_id)
      const clearedKeys = invalidateCache(`user/${collection.user_id}`)
      console.log('🧹 [BACKEND] Cleared cache keys:', clearedKeys)

      res.json({
        success: true,
        data: null,
        meta: {
          itemRemoved: true,
          collectionSize: updatedCollection.item_count || 0,
          organizationTip: 'Collection reorganized automatically'
        }
      } as ApiResponse<null>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[DEL] Collection item removal failed.'
      } as ApiResponse<null>)
    }
  }
}