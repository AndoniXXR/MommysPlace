import { Request, Response } from 'express'
import { ApiResponse, ResponseBuilder } from '../types/ApiResponse'
import { getDatabase } from '../database/Database'

interface SimpleBookmark {
  id: number
  collectionId: string
  postId: string
  sourceApi: string
  fileUrl: string
  previewUrl: string
  rating: string
  tags: {
    general: string[]
    artist: string[]
    character: string[]
    copyright: string[]
    species: string[]
    meta: string[]
  }
  addedAt: string
  postData: any
}

export class SimpleBookmarksController {
  private get db() {
    return getDatabase()
  }

  /**
   * GET /api/bookmarks/:userId
   * Obtener todos los bookmarks de un usuario usando collections + collection_items
   */
  public getUserBookmarks = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params

      if (!userId) {
        const response = ResponseBuilder.error('User ID is required', 'validation')
        res.status(400).json(response)
        return
      }

      // 1. Buscar la colección "Bookmarks" del usuario
      const bookmarksCollections = await this.db.all<any>(`
        SELECT id, name FROM collections 
        WHERE user_id = ? AND name = 'Bookmarks' 
        LIMIT 1
      `, [userId])

      if (!bookmarksCollections || bookmarksCollections.length === 0) {
        // No tiene colección de bookmarks, devolver array vacío
        const response = ResponseBuilder.success([], {
          totalFound: 0,
          operation: 'getUserBookmarks',
          userId,
          message: 'No bookmarks collection found'
        })
        res.json(response)
        return
      }

      const collection = bookmarksCollections[0] as any
      const collectionId = collection.id

      // 2. Obtener todos los items de la colección de bookmarks
      const items = await this.db.all<any>(`
        SELECT 
          ci.id,
          ci.collection_id as collectionId,
          ci.original_post_id as postId,
          ci.source_api as sourceApi,
          ci.file_url as fileUrl,
          ci.preview_url as previewUrl,
          ci.rating,
          ci.tags_general,
          ci.tags_artist,
          ci.tags_character,
          ci.tags_copyright,
          ci.tags_species,
          ci.tags_meta,
          ci.added_at as addedAt,
          ci.api_data as postData
        FROM collection_items ci
        WHERE ci.collection_id = ?
        ORDER BY ci.added_at DESC
      `, [collectionId])

      if (!Array.isArray(items)) {
        throw new Error('Invalid database response')
      }

      // 3. Formatear los bookmarks
      const bookmarks = items.map((item: any) => {
        // Helper function to safely parse JSON or return array if already parsed
        const safeParseJSON = (value: any): any[] => {
          if (!value) return []
          if (Array.isArray(value)) return value
          if (typeof value === 'string') {
            try {
              return JSON.parse(value)
            } catch {
              return []
            }
          }
          return []
        }

        return {
          id: item.id,
          collectionId: item.collectionId,
          postId: item.postId,
          sourceApi: item.sourceApi,
          fileUrl: item.fileUrl,
          previewUrl: item.previewUrl,
          rating: item.rating,
          tags: {
            general: safeParseJSON(item.tags_general),
            artist: safeParseJSON(item.tags_artist),
            character: safeParseJSON(item.tags_character),
            copyright: safeParseJSON(item.tags_copyright),
            species: safeParseJSON(item.tags_species),
            meta: safeParseJSON(item.tags_meta)
          },
          addedAt: item.addedAt,
          postData: typeof item.postData === 'string' ? JSON.parse(item.postData) : (item.postData || {})
        }
      })

      const response = ResponseBuilder.success(bookmarks, {
        totalFound: bookmarks.length,
        operation: 'getUserBookmarks',
        userId,
        collectionId
      })

      res.json(response)
    } catch (error) {
      console.error('Error fetching user bookmarks:', error)
      
      const response = ResponseBuilder.error(
        'Failed to fetch bookmarks',
        'server_error',
        error instanceof Error ? error.message : 'Unknown error'
      )
      
      res.status(500).json(response)
    }
  }

  /**
   * POST /api/bookmarks
   * Agregar un nuevo bookmark usando collections + collection_items
   */
  public addBookmark = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, postId, sourceApi, postData } = req.body

      console.log('🔖 [BACKEND] AddBookmark called with:', {
        userId,
        postId,
        sourceApi,
        postDataKeys: postData ? Object.keys(postData) : 'null',
        postDataTagsType: postData?.tags ? typeof postData.tags : 'undefined',
        postDataTagsArray: Array.isArray(postData?.tags),
        hasTagCategories: !!postData?.tag_categories
      })

      if (!userId || !postId || !sourceApi || !postData) {
        console.log('🔖 [BACKEND] Missing required fields:', { userId: !!userId, postId: !!postId, sourceApi: !!sourceApi, postData: !!postData })
        const response = ResponseBuilder.error(
          'Missing required fields: userId, postId, sourceApi, postData',
          'validation'
        )
        res.status(400).json(response)
        return
      }

      // 1. Buscar o crear la colección "Bookmarks" del usuario
      let existingCollections = await this.db.all<any>(`
        SELECT id FROM collections 
        WHERE user_id = ? AND name = 'Bookmarks'
        LIMIT 1
      `, [userId])

      let collectionId: string

      if (!existingCollections || existingCollections.length === 0) {
        // Crear nueva colección "Bookmarks"
        collectionId = `bookmarks_${userId}_${Date.now()}`
        
        await this.db.run(`
          INSERT INTO collections (
            id, name, user_id, description, is_system, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, NOW(), NOW())
        `, [
          collectionId,
          'Bookmarks',
          userId,
          'My saved posts',
          true
        ])

        console.log(`✅ Created new Bookmarks collection for user ${userId}: ${collectionId}`)
      } else {
        collectionId = existingCollections[0].id
      }

      // 2. Verificar si el bookmark ya existe
      console.log(`🔍 Checking for existing bookmark: collectionId=${collectionId}, postId=${postId}, sourceApi=${sourceApi}`)
      
      const existing = await this.db.all<any>(`
        SELECT id FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
        LIMIT 1
      `, [collectionId, postId, sourceApi])

      console.log(`🔍 Existing bookmark check result:`, existing)
      console.log(`🔍 Existing length:`, existing ? existing.length : 'null/undefined')

      if (existing && existing.length > 0) {
        console.log(`❌ Bookmark already exists - rejecting`)
        const response = ResponseBuilder.error('Bookmark already exists', 'validation')
        res.status(409).json(response)
        return
      }

      console.log(`✅ No existing bookmark found - proceeding with insert`)

      // 3. Extraer datos del post para insertar
      const fileUrl = postData.file_url || ''
      const previewUrl = postData.preview_url || postData.sample_url || ''
      const rating = postData.rating || 'unknown'
      const width = postData.width || 0
      const height = postData.height || 0
      const score = postData.score || 0

      // Parsear tags por categoría (manejar diferentes APIs)
      let tagsGeneral: string[] = []
      let tagsArtist: string[] = []
      let tagsCharacter: string[] = []
      let tagsCopyright: string[] = []
      let tagsSpecies: string[] = []
      let tagsMeta: string[] = []

      console.log('🔖 [BACKEND] Processing tags for sourceApi:', sourceApi)
      console.log('🔖 [BACKEND] PostData tags structure:', {
        hasTagStringGeneral: !!postData.tag_string_general,
        hasTagStringArtist: !!postData.tag_string_artist,
        hasTagsArray: !!postData.tags,
        hasTagString: !!postData.tag_string,
        tagsArrayLength: Array.isArray(postData.tags) ? postData.tags.length : 'not array'
      })

      // Si vienen tags categorizados (E621, Danbooru)
      if (postData.tag_string_general) {
        tagsGeneral = typeof postData.tag_string_general === 'string' 
          ? postData.tag_string_general.split(' ').filter((tag: string) => tag.trim() !== '')
          : Array.isArray(postData.tag_string_general) 
            ? postData.tag_string_general
            : []
      }
      if (postData.tag_string_artist) {
        tagsArtist = typeof postData.tag_string_artist === 'string'
          ? postData.tag_string_artist.split(' ').filter((tag: string) => tag.trim() !== '')
          : Array.isArray(postData.tag_string_artist)
            ? postData.tag_string_artist
            : []
      }
      if (postData.tag_string_character) {
        tagsCharacter = typeof postData.tag_string_character === 'string'
          ? postData.tag_string_character.split(' ').filter((tag: string) => tag.trim() !== '')
          : Array.isArray(postData.tag_string_character)
            ? postData.tag_string_character
            : []
      }
      if (postData.tag_string_copyright) {
        tagsCopyright = typeof postData.tag_string_copyright === 'string'
          ? postData.tag_string_copyright.split(' ').filter((tag: string) => tag.trim() !== '')
          : Array.isArray(postData.tag_string_copyright)
            ? postData.tag_string_copyright
            : []
      }
      if (postData.tag_string_species) {
        tagsSpecies = typeof postData.tag_string_species === 'string'
          ? postData.tag_string_species.split(' ').filter((tag: string) => tag.trim() !== '')
          : Array.isArray(postData.tag_string_species)
            ? postData.tag_string_species
            : []
      }
      if (postData.tag_string_meta) {
        tagsMeta = typeof postData.tag_string_meta === 'string'
          ? postData.tag_string_meta.split(' ').filter((tag: string) => tag.trim() !== '')
          : Array.isArray(postData.tag_string_meta)
            ? postData.tag_string_meta
            : []
      }

      // Si vienen tags como array (todas las APIs)
      if (postData.tags && Array.isArray(postData.tags)) {
        // Si no hay tags categorizados, todos van a general
        if (tagsGeneral.length === 0 && tagsArtist.length === 0 && tagsCharacter.length === 0 && tagsCopyright.length === 0) {
          tagsGeneral = postData.tags
          console.log('🔖 [BACKEND] Used tags array for general tags:', tagsGeneral)
        }
      }

      // Si viene tag_string (fallback)
      if (postData.tag_string && typeof postData.tag_string === 'string') {
        const allTags = postData.tag_string.split(' ').filter((tag: string) => tag.trim() !== '')
        if (tagsGeneral.length === 0 && tagsArtist.length === 0 && tagsCharacter.length === 0 && tagsCopyright.length === 0) {
          tagsGeneral = allTags
          console.log('🔖 [BACKEND] Used tag_string for general tags:', tagsGeneral)
        }
      }

      console.log('🔖 [BACKEND] Final tags processed:', {
        general: tagsGeneral.length,
        artist: tagsArtist.length,
        character: tagsCharacter.length,
        copyright: tagsCopyright.length,
        species: tagsSpecies.length,
        meta: tagsMeta.length,
        totalTags: tagsGeneral.length + tagsArtist.length + tagsCharacter.length + tagsCopyright.length + tagsSpecies.length + tagsMeta.length
      })

      // 4. Insertar el bookmark como collection_item
      const result = await this.db.run(`
        INSERT INTO collection_items (
          collection_id,
          original_post_id,
          source_api,
          file_url,
          preview_url,
          width,
          height,
          rating,
          score,
          tags_general,
          tags_artist,
          tags_character,
          tags_copyright,
          tags_species,
          tags_meta,
          api_data,
          added_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `, [
        collectionId,
        postId,
        sourceApi,
        fileUrl,
        previewUrl,
        width,
        height,
        rating,
        score,
        JSON.stringify(tagsGeneral),
        JSON.stringify(tagsArtist),
        JSON.stringify(tagsCharacter),
        JSON.stringify(tagsCopyright),
        JSON.stringify(tagsSpecies),
        JSON.stringify(tagsMeta),
        JSON.stringify(postData)
      ])

      console.log('🔖 [BACKEND] Database insert result:', { insertId: result.insertId, affectedRows: result.affectedRows })

      const insertId = result.insertId

      const newBookmark: SimpleBookmark = {
        id: insertId,
        collectionId,
        postId,
        sourceApi,
        fileUrl,
        previewUrl,
        rating,
        tags: {
          general: tagsGeneral,
          artist: tagsArtist,
          character: tagsCharacter,
          copyright: tagsCopyright,
          species: tagsSpecies,
          meta: tagsMeta
        },
        addedAt: new Date().toISOString(),
        postData
      }

      const response = ResponseBuilder.success(newBookmark, {
        operation: 'addBookmark',
        resourceId: insertId,
        collectionId
      })

      console.log(`✅ Added bookmark: Post ${postId} from ${sourceApi} to collection ${collectionId}`)
      res.status(201).json(response)
    } catch (error) {
      console.error('🔖 [BACKEND] Error adding bookmark:', error)
      console.error('🔖 [BACKEND] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack',
        type: typeof error
      })
      
      const response = ResponseBuilder.error(
        'Failed to add bookmark',
        'server_error',
        error instanceof Error ? error.message : 'Unknown error'
      )
      
      res.status(500).json(response)
    }
  }

  /**
   * DELETE /api/bookmarks/:userId/:postId/:sourceApi
   * Eliminar un bookmark específico
   */
  public removeBookmark = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, postId, sourceApi } = req.params

      if (!userId || !postId || !sourceApi) {
        const response = ResponseBuilder.error(
          'Missing required parameters: userId, postId, sourceApi',
          'validation'
        )
        res.status(400).json(response)
        return
      }

      // 1. Buscar la colección "Bookmarks" del usuario
      const collections = await this.db.all<any>(`
        SELECT id FROM collections 
        WHERE user_id = ? AND name = 'Bookmarks'
        LIMIT 1
      `, [userId])

      if (!collections || collections.length === 0) {
        const response = ResponseBuilder.error('Bookmarks collection not found', 'not_found')
        res.status(404).json(response)
        return
      }

      const collectionId = collections[0].id

      // 2. Verificar si existe el bookmark
      const existing = await this.db.all<any>(`
        SELECT id FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
        LIMIT 1
      `, [collectionId, postId, sourceApi])

      if (!existing || existing.length === 0) {
        const response = ResponseBuilder.error('Bookmark not found', 'not_found')
        res.status(404).json(response)
        return
      }

      // 3. Eliminar el bookmark
      console.log(`🔍 About to delete: collectionId=${collectionId}, postId=${postId}, sourceApi=${sourceApi}`)
      
      const deleteResult = await this.db.run(`
        DELETE FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
      `, [collectionId, postId, sourceApi])

      console.log(`🔍 Delete result:`, deleteResult)
      console.log(`🔍 Affected rows:`, deleteResult.affectedRows)

      if (deleteResult.affectedRows === 0) {
        const response = ResponseBuilder.error('Bookmark not found or already deleted', 'not_found')
        res.status(404).json(response)
        return
      }

      const response = ResponseBuilder.success({ removed: true }, {
        operation: 'removeBookmark',
        affected: deleteResult.affectedRows,
        collectionId
      })

      console.log(`✅ Removed bookmark: Post ${postId} from ${sourceApi} in collection ${collectionId}`)
      res.json(response)
    } catch (error) {
      console.error('Error removing bookmark:', error)
      
      const response = ResponseBuilder.error(
        'Failed to remove bookmark',
        'server_error',
        error instanceof Error ? error.message : 'Unknown error'
      )
      
      res.status(500).json(response)
    }
  }

  /**
   * GET /api/bookmarks/:userId/check/:postId/:sourceApi
   * Verificar si un post específico está en bookmarks
   */
  public checkBookmark = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, postId, sourceApi } = req.params

      if (!userId || !postId || !sourceApi) {
        const response = ResponseBuilder.error(
          'Missing required parameters: userId, postId, sourceApi',
          'validation'
        )
        res.status(400).json(response)
        return
      }

      // 1. Buscar la colección "Bookmarks" del usuario
      const collections = await this.db.all<any>(`
        SELECT id FROM collections 
        WHERE user_id = ? AND name = 'Bookmarks'
        LIMIT 1
      `, [userId])

      if (!collections || collections.length === 0) {
        // No hay colección, por lo tanto no está bookmarked
        const response = ResponseBuilder.success({ isBookmarked: false }, {
          operation: 'checkBookmark',
          postId,
          sourceApi
        })
        res.json(response)
        return
      }

      const collectionId = collections[0].id
      console.log(`🔍 checkBookmark: collectionId=${collectionId}, postId=${postId}, sourceApi=${sourceApi}`)

      // 2. Verificar si existe el bookmark
      const bookmark = await this.db.all<any>(`
        SELECT id FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
        LIMIT 1
      `, [collectionId, postId, sourceApi])

      console.log(`🔍 checkBookmark result:`, bookmark)
      console.log(`🔍 checkBookmark length:`, bookmark ? bookmark.length : 'null/undefined')

      const isBookmarked = bookmark && bookmark.length > 0
      console.log(`🔍 isBookmarked final result:`, isBookmarked)

      const response = ResponseBuilder.success({ isBookmarked }, {
        operation: 'checkBookmark',
        postId,
        sourceApi,
        collectionId
      })

      res.json(response)
    } catch (error) {
      console.error('Error checking bookmark:', error)
      
      const response = ResponseBuilder.error(
        'Failed to check bookmark status',
        'server_error',
        error instanceof Error ? error.message : 'Unknown error'
      )
      
      res.status(500).json(response)
    }
  }
}
