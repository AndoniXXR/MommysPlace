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
  tags: any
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
      const bookmarks = items.map((item: any) => ({
        id: item.id,
        collectionId: item.collectionId,
        postId: item.postId,
        sourceApi: item.sourceApi,
        fileUrl: item.fileUrl,
        previewUrl: item.previewUrl,
        rating: item.rating,
        tags: {
          general: item.tags_general ? JSON.parse(item.tags_general) : [],
          artist: item.tags_artist ? JSON.parse(item.tags_artist) : [],
          character: item.tags_character ? JSON.parse(item.tags_character) : [],
          copyright: item.tags_copyright ? JSON.parse(item.tags_copyright) : [],
          species: item.tags_species ? JSON.parse(item.tags_species) : [],
          meta: item.tags_meta ? JSON.parse(item.tags_meta) : []
        },
        addedAt: item.addedAt,
        postData: item.postData ? JSON.parse(item.postData) : {}
      }))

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

      if (!userId || !postId || !sourceApi || !postData) {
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
      const [existing] = await this.db.query(`
        SELECT id FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
        LIMIT 1
      `, [collectionId, postId, sourceApi])

      if (existing && Array.isArray(existing) && existing.length > 0) {
        const response = ResponseBuilder.error('Bookmark already exists', 'validation')
        res.status(409).json(response)
        return
      }

      // 3. Extraer datos del post para insertar
      const fileUrl = postData.file_url || ''
      const previewUrl = postData.preview_url || postData.sample_url || ''
      const rating = postData.rating || 'unknown'
      const width = postData.width || 0
      const height = postData.height || 0
      const score = postData.score || 0

      // Parsear tags por categoría (si vienen del postData)
      const tagsGeneral = postData.tag_string ? postData.tag_string.split(' ') : []
      const tagsArtist = postData.tag_string_artist ? postData.tag_string_artist.split(' ') : []
      const tagsCharacter = postData.tag_string_character ? postData.tag_string_character.split(' ') : []
      const tagsCopyright = postData.tag_string_copyright ? postData.tag_string_copyright.split(' ') : []

      // 4. Insertar el bookmark como collection_item
      const [result] = await this.db.query(`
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
          api_data,
          added_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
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
        JSON.stringify(postData)
      ])

      const insertId = (result as any).insertId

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
          copyright: tagsCopyright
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
      console.error('Error adding bookmark:', error)
      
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
      const [collections] = await this.db.query(`
        SELECT id FROM collections 
        WHERE user_id = ? AND name = 'Bookmarks'
        LIMIT 1
      `, [userId])

      if (!collections || !Array.isArray(collections) || collections.length === 0) {
        const response = ResponseBuilder.error('Bookmarks collection not found', 'not_found')
        res.status(404).json(response)
        return
      }

      const collectionId = (collections[0] as any).id

      // 2. Verificar si existe el bookmark
      const [existing] = await this.db.query(`
        SELECT id FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
        LIMIT 1
      `, [collectionId, postId, sourceApi])

      if (!existing || !Array.isArray(existing) || existing.length === 0) {
        const response = ResponseBuilder.error('Bookmark not found', 'not_found')
        res.status(404).json(response)
        return
      }

      // 3. Eliminar el bookmark
      await this.db.query(`
        DELETE FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
      `, [collectionId, postId, sourceApi])

      const response = ResponseBuilder.success({ removed: true }, {
        operation: 'removeBookmark',
        affected: 1,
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
      const [collections] = await this.db.query(`
        SELECT id FROM collections 
        WHERE user_id = ? AND name = 'Bookmarks'
        LIMIT 1
      `, [userId])

      if (!collections || !Array.isArray(collections) || collections.length === 0) {
        // No hay colección, por lo tanto no está bookmarked
        const response = ResponseBuilder.success({ isBookmarked: false }, {
          operation: 'checkBookmark',
          postId,
          sourceApi
        })
        res.json(response)
        return
      }

      const collectionId = (collections[0] as any).id

      // 2. Verificar si existe el bookmark
      const [bookmark] = await this.db.query(`
        SELECT id FROM collection_items 
        WHERE collection_id = ? AND original_post_id = ? AND source_api = ?
        LIMIT 1
      `, [collectionId, postId, sourceApi])

      const isBookmarked = bookmark && Array.isArray(bookmark) && bookmark.length > 0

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
