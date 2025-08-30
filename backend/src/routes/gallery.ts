// Gallery API Routes - Rule-34 App Backend
// Handles requests to different content gallery sources (creative naming)

import { Router } from 'express'
import { param, query } from 'express-validator'
import { GalleryController } from '../controllers/GalleryController'
import { validateRequest } from '../middleware/validateRequest'
import { cacheMiddleware } from '../middleware/cache'

const router = Router()
const galleryController = new GalleryController()

/**
 * GET /api/gallery/:source/feed
 * Fetch content from specified gallery source
 * 
 * Creative naming instead of "booru":
 * - source: Content source identifier (e.g., "cosmic-gallery", "pixel-archive", "art-nexus")
 * 
 * Query parameters:
 * - endpoint: Source endpoint URL
 * - limit: number (default: 29) 
 * - page: number (default: 1)
 * - tags: string ("pokemon|animated|-furry")
 * - sort: "score" | "recent" | "random" | "trending"
 * - rating: "safe" | "mature" | "explicit"
 * - quality: string (">=50") - Minimum quality score
 */
router.get('/:source/feed',
  [
    param('source')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Source must contain only lowercase letters, numbers, and hyphens')
      .isLength({ min: 3, max: 50 })
      .withMessage('Source name must be between 3 and 50 characters'),
    query('endpoint')
      .optional()
      .isURL()
      .withMessage('Endpoint must be a valid URL'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100 items'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('tags')
      .optional()
      .isString()
      .isLength({ max: 500 })
      .withMessage('Tags must be a string with max 500 characters'),
    query('sort')
      .optional()
      .isIn(['score', 'recent', 'random', 'trending', 'popular'])
      .withMessage('Sort must be: score, recent, random, trending, or popular'),
    query('rating')
      .optional()
      .isIn(['safe', 'mature', 'explicit'])
      .withMessage('Rating must be: safe, mature, or explicit'),
    query('quality')
      .optional()
      .matches(/^(>=|<=|>|<)?\d+$/)
      .withMessage('Quality must be a valid score filter (e.g., >=50)')
  ],
  validateRequest,
  cacheMiddleware(300), // 5 minutes cache
  galleryController.getFeed
)

/**
 * GET /api/gallery/:source/discover
 * Discover trending or featured content from a source
 */
router.get('/:source/discover',
  [
    param('source')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Invalid source format'),
    query('type')
      .optional()
      .isIn(['trending', 'featured', 'popular', 'new'])
      .withMessage('Discovery type must be: trending, featured, popular, or new'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('timeframe')
      .optional()
      .isIn(['hour', 'day', 'week', 'month', 'year', 'all'])
      .withMessage('Timeframe must be: hour, day, week, month, year, or all')
  ],
  validateRequest,
  cacheMiddleware(600), // 10 minutes cache for discovery
  galleryController.discoverContent
)

/**
 * GET /api/gallery/:source/spotlight/:id
 * Get detailed view of a specific content item (spotlight feature)
 */
router.get('/:source/spotlight/:id',
  [
    param('source')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Invalid source format'),
    param('id')
      .isInt({ min: 1 })
      .withMessage('Content ID must be a positive integer')
  ],
  validateRequest,
  cacheMiddleware(1800), // 30 minutes cache for individual items
  galleryController.getSpotlight
)

/**
 * GET /api/gallery/:source/random-picks
 * Get random content picks from the source
 */
router.get('/:source/random-picks',
  [
    param('source')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Invalid source format'),
    query('count')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Count must be between 1 and 50'),
    query('rating')
      .optional()
      .isIn(['safe', 'mature', 'explicit'])
      .withMessage('Rating filter required'),
    query('exclude_tags')
      .optional()
      .isString()
      .withMessage('Exclude tags must be a string')
  ],
  validateRequest,
  cacheMiddleware(120), // 2 minutes cache for random (shorter for freshness)
  galleryController.getRandomPicks
)

/**
 * GET /api/gallery/sources
 * Get list of available gallery sources with metadata
 */
router.get('/sources',
  cacheMiddleware(3600), // 1 hour cache
  galleryController.getAvailableSources
)

/**
 * GET /api/gallery/:source/stats
 * Get statistics and metadata for a gallery source
 */
router.get('/:source/stats',
  [
    param('source')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Invalid source format')
  ],
  validateRequest,
  cacheMiddleware(1800), // 30 minutes cache
  galleryController.getSourceStats
)

/**
 * GET /api/gallery/download
 * Proxy file downloads to bypass CORS restrictions
 */
router.get('/download',
  [
    query('url')
      .isURL()
      .withMessage('Valid URL required'),
    query('filename')
      .optional()
      .isString()
      .withMessage('Filename must be a string')
  ],
  validateRequest,
  galleryController.downloadFile
)

export default router