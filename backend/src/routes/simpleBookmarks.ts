import { Router } from 'express'
import { param, body } from 'express-validator'
import { SimpleBookmarksController } from '../controllers/SimpleBookmarksController'
import { validateRequest } from '../middleware/validateRequest'

const router = Router()
const bookmarksController = new SimpleBookmarksController()

/**
 * GET /api/bookmarks/:userId
 * Obtener todos los bookmarks de un usuario
 * SIMPLE - SIN CACHE - DIRECTO A BASE DE DATOS
 */
router.get('/:userId',
  [
    param('userId')
      .notEmpty()
      .withMessage('User ID is required')
      .isLength({ min: 1, max: 100 })
      .withMessage('Invalid user ID format')
  ],
  validateRequest,
  bookmarksController.getUserBookmarks
)

/**
 * POST /api/bookmarks
 * Agregar un nuevo bookmark
 * SIMPLE - DIRECTO A BASE DE DATOS
 */
router.post('/',
  [
    body('userId')
      .notEmpty()
      .withMessage('User ID is required')
      .isLength({ min: 1, max: 100 })
      .withMessage('Invalid user ID format'),
    body('postId')
      .notEmpty()
      .withMessage('Post ID is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Invalid post ID format'),
    body('sourceApi')
      .notEmpty()
      .withMessage('Source API is required')
      .isIn(['danbooru', 'rule34', 'e621', 'e926', 'gelbooru', 'safebooru', 'e6ai', 'yandere'])
      .withMessage('Invalid source API'),
    body('postData')
      .notEmpty()
      .withMessage('Post data is required')
      .isObject()
      .withMessage('Post data must be an object')
  ],
  validateRequest,
  bookmarksController.addBookmark
)

/**
 * DELETE /api/bookmarks/:userId/:postId/:sourceApi
 * Eliminar un bookmark específico
 * SIMPLE - DIRECTO A BASE DE DATOS
 */
router.delete('/:userId/:postId/:sourceApi',
  [
    param('userId')
      .notEmpty()
      .withMessage('User ID is required')
      .isLength({ min: 1, max: 100 })
      .withMessage('Invalid user ID format'),
    param('postId')
      .notEmpty()
      .withMessage('Post ID is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Invalid post ID format'),
    param('sourceApi')
      .notEmpty()
      .withMessage('Source API is required')
      .isIn(['danbooru', 'rule34', 'e621', 'e926', 'gelbooru', 'safebooru', 'e6ai', 'yandere'])
      .withMessage('Invalid source API')
  ],
  validateRequest,
  bookmarksController.removeBookmark
)

/**
 * GET /api/bookmarks/:userId/check/:postId/:sourceApi
 * Verificar si un post está en bookmarks
 * SIMPLE - CONSULTA RÁPIDA
 */
router.get('/:userId/check/:postId/:sourceApi',
  [
    param('userId')
      .notEmpty()
      .withMessage('User ID is required')
      .isLength({ min: 1, max: 100 })
      .withMessage('Invalid user ID format'),
    param('postId')
      .notEmpty()
      .withMessage('Post ID is required')
      .isLength({ min: 1, max: 255 })
      .withMessage('Invalid post ID format'),
    param('sourceApi')
      .notEmpty()
      .withMessage('Source API is required')
      .isIn(['danbooru', 'rule34', 'e621', 'e926', 'gelbooru', 'safebooru', 'e6ai', 'yandere'])
      .withMessage('Invalid source API')
  ],
  validateRequest,
  bookmarksController.checkBookmark
)

export default router
