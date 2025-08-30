import { Request, Response } from 'express'
import { ApiResponse } from '../types/ApiResponse'

export const notFoundHandler = (req: Request, res: Response): void => {
  const response: ApiResponse<null> = {
    success: false,
    error: '🗺️ This path leads nowhere in our digital gallery.',
    meta: {
      suggestion: 'Double-check the URL or explore our available endpoints below.',
      availableEndpoints: {
        gallery: {
          feed: 'GET /api/gallery/:source/feed',
          spotlight: 'GET /api/gallery/:source/spotlight/:id',
          discover: 'GET /api/gallery/:source/discover',
          randomPicks: 'GET /api/gallery/:source/random-picks',
          sources: 'GET /api/gallery/sources',
          stats: 'GET /api/gallery/:source/stats'
        },
        discovery: {
          tagSearch: 'GET /api/discovery/tags/search',
          suggestions: 'GET /api/discovery/suggestions/:source',
          categories: 'GET /api/discovery/explore/categories',
          similar: 'GET /api/discovery/semantic/similar',
          analytics: 'GET /api/discovery/trends/analytics',
          autocomplete: 'GET /api/discovery/autocomplete/:source',
          feedback: 'POST /api/discovery/feedback'
        },
        media: {
          showcase: 'GET /api/media/:id/showcase',
          variants: 'GET /api/media/:id/variants',
          download: 'GET /api/media/:id/download',
          analytics: 'GET /api/media/:id/analytics',
          report: 'POST /api/media/:id/report',
          addToCollection: 'POST /api/media/:id/collection'
        },
        collections: {
          userCollections: 'GET /api/collections/user/:userId',
          createCollection: 'POST /api/collections',
          collectionDetails: 'GET /api/collections/:id'
        },
        system: {
          health: 'GET /api/health',
          status: 'GET /api/health/status',
          metrics: 'GET /api/health/metrics'
        }
      },
      requestedPath: req.path,
      method: req.method,
      documentation: `${req.protocol}://${req.get('host')}/api`,
      explorerTip: '🧭 Visit /api for an interactive endpoint explorer!'
    },
    timestamp: new Date().toISOString()
  }

  res.status(404).json(response)
}