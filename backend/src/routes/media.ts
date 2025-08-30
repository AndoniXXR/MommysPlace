import { Router } from 'express'
import { param, query, body } from 'express-validator'
import { MediaController } from '../controllers/MediaController'
import { validateRequest } from '../middleware/validateRequest'
import { cacheMiddleware } from '../middleware/cache'

const router = Router()
const mediaController = new MediaController()

router.get('/:id/showcase',
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Media ID must be a positive integer')
  ],
  validateRequest,
  cacheMiddleware(1800),
  mediaController.getShowcase
)

router.get('/:id/variants',
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Media ID must be a positive integer'),
    query('format')
      .optional()
      .isIn(['webp', 'jpg', 'png', 'gif'])
      .withMessage('Format must be webp, jpg, png, or gif'),
    query('quality')
      .optional()
      .isIn(['thumbnail', 'preview', 'optimal', 'original'])
      .withMessage('Quality must be thumbnail, preview, optimal, or original'),
    query('size')
      .optional()
      .matches(/^\d+x\d+$/)
      .withMessage('Size must be in format WIDTHxHEIGHT')
  ],
  validateRequest,
  cacheMiddleware(600),
  mediaController.getVariants
)

router.get('/:id/download',
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Media ID must be a positive integer'),
    query('quality')
      .optional()
      .isIn(['thumbnail', 'preview', 'optimal', 'original'])
      .withMessage('Quality must be thumbnail, preview, optimal, or original'),
    query('track_download')
      .optional()
      .isBoolean()
      .withMessage('Track download must be boolean')
  ],
  validateRequest,
  mediaController.downloadMedia
)


router.post('/:id/report',
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Media ID must be a positive integer'),
    body('reason')
      .isIn(['inappropriate_content', 'copyright_violation', 'malware', 'spam', 'harassment', 'illegal_content'])
      .withMessage('Invalid report reason'),
    body('description')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Description must be under 500 characters'),
    body('anonymous')
      .optional()
      .isBoolean()
      .withMessage('Anonymous must be boolean')
  ],
  validateRequest,
  mediaController.reportContent
)

router.post('/:id/collection',
  [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Media ID must be a positive integer'),
    body('collection_id')
      .notEmpty()
      .withMessage('Collection ID is required'),
    body('user_id')
      .notEmpty()
      .withMessage('User ID is required'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array')
  ],
  validateRequest,
  mediaController.addToCollection
)

export default router