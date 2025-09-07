import { Router } from 'express'
import { param, query, body } from 'express-validator'
import { CollectionsController } from '../controllers/CollectionsController'
// import { SimpleCollectionsController } from '../controllers/SimpleCollectionsController'
import { validateRequest } from '../middleware/validateRequest'
import { cacheMiddleware } from '../middleware/cache'
import { authenticateToken, requireOwnership } from '../middleware/auth'

const router = Router()
const collectionsController = new CollectionsController()
// const simpleController = new SimpleCollectionsController()

router.get('/user/:userId',
  [
    param('userId')
      .isString()
      .isLength({ min: 1, max: 50 })
      .withMessage('User ID is required'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50')
  ],
  validateRequest,
  authenticateToken,
  requireOwnership('userId'),
  // ULTRA-SIMPLE: Direct database queries with zero caching
  collectionsController.getUserCollections
)

router.post('/',
  [
    body('name')
      .notEmpty()
      .isLength({ min: 1, max: 100 })
      .withMessage('Collection name is required'),
    body('description')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Description too long')
  ],
  validateRequest,
  authenticateToken,
  collectionsController.createCollection
)

router.get('/:id',
  [
    param('id')
      .isString()
      .withMessage('Collection ID is required')
  ],
  validateRequest,
  // CACHE DISABLED: Always fetch fresh collection data
  collectionsController.getCollection
)

router.put('/:id',
  [
    param('id')
      .isString()
      .withMessage('Collection ID is required'),
    body('name')
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage('Collection name must be valid')
  ],
  validateRequest,
  collectionsController.updateCollection
)

router.delete('/:id',
  [
    param('id')
      .isString()
      .withMessage('Collection ID is required')
  ],
  validateRequest,
  collectionsController.deleteCollection
)

router.post('/:id/items',
  [
    param('id')
      .isString()
      .withMessage('Collection ID is required'),
    body('mediaId')
      .custom((value) => {
        // Accept both strings and numbers for media ID
        if (typeof value === 'string' && value.length > 0) return true
        if (typeof value === 'number' && value > 0) return true
        throw new Error('Media ID is required')
      }),
    body('personalTags')
      .optional()
      .isArray()
      .withMessage('Personal tags must be an array'),
    body('postData')
      .notEmpty()
      .withMessage('Post data is required for complete bookmark'),
    body('source')
      .notEmpty()
      .withMessage('Source is required for complete bookmark')
  ],
  validateRequest,
  // ULTRA-SIMPLE: Direct database insert without caching
  collectionsController.addToCollection
)

router.delete('/:id/items/:mediaId',
  [
    param('id')
      .isString()
      .withMessage('Collection ID is required'),
    param('mediaId')
      .isInt({ min: 1 })
      .withMessage('Media ID is required')
  ],
  validateRequest,
  collectionsController.removeFromCollection
)

export default router