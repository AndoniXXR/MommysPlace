// Discovery API Routes - Rule-34 App Backend
// Tag discovery, search suggestions, and content exploration

import { Router } from 'express'
import { param, query } from 'express-validator'
import { DiscoveryController } from '../controllers/DiscoveryController'
import { validateRequest } from '../middleware/validateRequest'
import { cacheMiddleware } from '../middleware/cache'

const router = Router()
const discoveryController = new DiscoveryController()

/**
 * GET /api/discovery/tags/search
 * Smart tag search with autocompletion and suggestions
 * 
 * Creative approach to tag discovery:
 * - Uses "discovery" instead of "tags" for broader concept
 * - Implements intelligent suggestion system
 */
router.get('/tags/search',
  [
    query('q')
      .notEmpty()
      .withMessage('Search query is required')
      .isLength({ min: 1, max: 100 })
      .withMessage('Query must be between 1 and 100 characters')
      .matches(/^[a-zA-Z0-9\s_-]+$/)
      .withMessage('Query contains invalid characters'),
    query('source')
      .optional()
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Source format invalid'),
    query('sort')
      .optional()
      .isIn(['relevance', 'popularity', 'alphabetical', 'recent'])
      .withMessage('Sort must be: relevance, popularity, alphabetical, or recent'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50'),
    query('category')
      .optional()
      .isIn(['character', 'series', 'artist', 'style', 'general', 'meta'])
      .withMessage('Invalid category filter')
  ],
  validateRequest,
  cacheMiddleware(600), // 10 minutes cache for tag searches
  discoveryController.searchTags
)

/**
 * GET /api/discovery/suggestions/:source
 * Get smart suggestions based on user context or trending
 */
router.get('/suggestions/:source',
  [
    param('source')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Invalid source format'),
    query('type')
      .optional()
      .isIn(['trending', 'personalized', 'random', 'similar'])
      .withMessage('Suggestion type must be: trending, personalized, random, or similar'),
    query('context')
      .optional()
      .isString()
      .isLength({ max: 200 })
      .withMessage('Context must be a string with max 200 characters'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 20 })
      .withMessage('Limit must be between 1 and 20')
  ],
  validateRequest,
  cacheMiddleware(900), // 15 minutes cache
  discoveryController.getSuggestions
)

/**
 * GET /api/discovery/explore/categories
 * Explore content by categories and themes
 */
router.get('/explore/categories',
  [
    query('source')
      .optional()
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Invalid source format'),
    query('depth')
      .optional()
      .isIn(['shallow', 'medium', 'deep'])
      .withMessage('Depth must be: shallow, medium, or deep'),
    query('include_stats')
      .optional()
      .isBoolean()
      .withMessage('Include stats must be boolean')
  ],
  validateRequest,
  cacheMiddleware(3600), // 1 hour cache for categories
  discoveryController.exploreCategories
)




/**
 * GET /api/discovery/autocomplete/:source
 * Advanced autocomplete with context awareness
 */
router.get('/autocomplete/:source',
  [
    param('source')
      .matches(/^[a-z0-9-]+$/)
      .withMessage('Invalid source format'),
    query('prefix')
      .notEmpty()
      .withMessage('Prefix is required for autocomplete')
      .isLength({ min: 1, max: 30 })
      .withMessage('Prefix must be between 1 and 30 characters'),
    query('context_tags')
      .optional()
      .isString()
      .withMessage('Context tags must be a string'),
    query('limit')
      .optional()
      .isInt({ min: 3, max: 15 })
      .withMessage('Limit must be between 3 and 15')
  ],
  validateRequest,
  cacheMiddleware(300), // 5 minutes cache for autocomplete
  discoveryController.getAutocomplete
)

export default router