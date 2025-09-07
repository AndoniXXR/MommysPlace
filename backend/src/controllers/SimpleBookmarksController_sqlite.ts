import { Request, Response } from 'express'
import { ApiResponse, ResponseBuilder } from '../types/ApiResponse'
import { getDatabase } from '../database/Database'

interface SimpleBookmark {
  id: string
  userId: string
  postId: string
  sourceApi: string
  postData: any
  createdAt: string
}

export class SimpleBookmarksController {
  private get db() {
    return getDatabase()
  }

  /**
   * GET /api/bookmarks/:userId
   * Obtener todos los bookmarks de un usuario - SIN CACHE
   */
  public getUserBookmarks = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params

      if (!userId) {
        const response = ResponseBuilder.error('User ID is required', 'validation')
        res.status(400).json(response)
        return
      }

      // Query directa sin cache - simple y confiable
      const bookmarks = await this.db.all(`
        SELECT 
          id,
          user_id as userId,
          post_id as postId,
          source_api as sourceApi,
          post_data as postData,
          created_at as createdAt
        FROM user_bookmarks 
        WHERE user_id = ? 
        ORDER BY created_at DESC
      `, [userId])

      // Parse JSON data
      const parsedBookmarks = bookmarks.map((bookmark: any) => ({
        ...bookmark,
        postData: typeof bookmark.postData === 'string' 
          ? JSON.parse(bookmark.postData) 
          : bookmark.postData
      }))

      const response = ResponseBuilder.success(parsedBookmarks, {
        totalFound: parsedBookmarks.length,
        operation: 'getUserBookmarks',
        userId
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
   * Agregar un nuevo bookmark - DIRECTO A BASE DE DATOS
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

      // Verificar si ya existe el bookmark
      const existing = await this.db.get(`
        SELECT id FROM user_bookmarks 
        WHERE user_id = ? AND post_id = ? AND source_api = ?
      `, [userId, postId, sourceApi])

      if (existing) {
        const response = ResponseBuilder.error('Bookmark already exists', 'validation')
        res.status(409).json(response)
        return
      }

      // Insertar bookmark directamente
      const bookmarkId = `bookmark_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      await this.db.run(`
        INSERT INTO user_bookmarks (
          id, user_id, post_id, source_api, post_data, created_at
        ) VALUES (?, ?, ?, ?, ?, ?)
      `, [
        bookmarkId,
        userId,
        postId,
        sourceApi,
        JSON.stringify(postData),
        new Date().toISOString()
      ])

      const newBookmark: SimpleBookmark = {
        id: bookmarkId,
        userId,
        postId,
        sourceApi,
        postData,
        createdAt: new Date().toISOString()
      }

      const response = ResponseBuilder.success(newBookmark, {
        operation: 'addBookmark',
        resourceId: bookmarkId
      })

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
   * Eliminar un bookmark específico - DIRECTO A BASE DE DATOS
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

      // Verificar si existe el bookmark
      const existing = await this.db.get(`
        SELECT id FROM user_bookmarks 
        WHERE user_id = ? AND post_id = ? AND source_api = ?
      `, [userId, postId, sourceApi])

      if (!existing) {
        const response = ResponseBuilder.error('Bookmark not found', 'not_found')
        res.status(404).json(response)
        return
      }

      // Eliminar bookmark directamente
      await this.db.run(`
        DELETE FROM user_bookmarks 
        WHERE user_id = ? AND post_id = ? AND source_api = ?
      `, [userId, postId, sourceApi])

      const response = ResponseBuilder.success({ removed: true }, {
        operation: 'removeBookmark',
        affected: 1
      })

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

      const bookmark = await this.db.get(`
        SELECT id FROM user_bookmarks 
        WHERE user_id = ? AND post_id = ? AND source_api = ?
      `, [userId, postId, sourceApi])

      const response = ResponseBuilder.success({ isBookmarked: !!bookmark }, {
        operation: 'checkBookmark',
        postId,
        sourceApi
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
