import { Router } from 'express'
import { param, query, body } from 'express-validator'
import { CollectionsController } from '../controllers/CollectionsController'
import { validateRequest } from '../middleware/validateRequest'
import { cacheMiddleware } from '../middleware/cache'

const router = Router()
const collectionsController = new CollectionsController()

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
  cacheMiddleware(600),
  collectionsController.getUserCollections
)

router.post('/',
  [
    body('name')
      .notEmpty()
      .isLength({ min: 1, max: 100 })
      .withMessage('Collection name is required'),
    body('userId')
      .notEmpty()
      .withMessage('User ID is required'),
    body('description')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Description too long')
  ],
  validateRequest,
  collectionsController.createCollection
)

router.get('/:id',
  [
    param('id')
      .isString()
      .withMessage('Collection ID is required')
  ],
  validateRequest,
  cacheMiddleware(300),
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
      .isInt({ min: 1 })
      .withMessage('Media ID is required'),
    body('personalTags')
      .optional()
      .isArray()
      .withMessage('Personal tags must be an array')
  ],
  validateRequest,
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