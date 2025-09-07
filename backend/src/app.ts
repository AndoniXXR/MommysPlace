// Rule-34 App Backend - Main Application
// Express + TypeScript API Server - Creative Naming System

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { config } from './config/environment'
import { errorHandler } from './middleware/errorHandler'
import { notFoundHandler } from './middleware/notFound'
import { initializeDatabase } from './database/Database'
import { getCacheService } from './services/CacheService'

// Import routes with creative names
import galleryRoutes from './routes/gallery'        // Instead of booru
import discoveryRoutes from './routes/discovery'    // Instead of tags  
import mediaRoutes from './routes/media'           // Instead of posts
import healthRoutes from './routes/health'
import collectionsRoutes from './routes/collections' // User collections
import monitoringRoutes from './routes/monitoring'  // Circuit breakers and monitoring
import authRoutes from './routes/auth'             // User authentication
import simpleBookmarksRoutes from './routes/simpleBookmarks' // Simple bookmarks system

const app = express()

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }, // Allow cross-origin images
  crossOriginEmbedderPolicy: false, // Disable for better compatibility
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: "same-origin" }
}))

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? [config.frontend.url]
    : [
        'http://localhost:3000', 'http://127.0.0.1:3000',
        'http://localhost:3001', 'http://127.0.0.1:3001', 
        'http://localhost:3002', 'http://127.0.0.1:3002',
        'http://localhost:3003', 'http://127.0.0.1:3003'
      ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization']
}))

// Compression and logging
app.use(compression())
app.use(morgan('combined'))

// Intelligent rate limiting with user-based limits
const createRateLimiter = (windowMs: number, max: number, skipSuccessful: boolean = false) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      error: 'Too many requests',
      message: '🚀 Whoa there, speed racer! Too many requests. Take a coffee break and try again.',
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: skipSuccessful,
    keyGenerator: (req) => {
      // Use IP + User-Agent for better user identification
      return `${req.ip}_${req.get('User-Agent')?.slice(0, 50) || 'unknown'}`
    }
  })
}

// Different limits for different endpoints
const generalLimiter = createRateLimiter(
  15 * 60 * 1000, 
  process.env.NODE_ENV === 'production' ? 300 : 1000
) // 300 in production, 1000 in development per 15 minutes
const searchLimiter = createRateLimiter(
  1 * 60 * 1000, 
  process.env.NODE_ENV === 'production' ? 60 : 200
) // 60 in production, 200 in development per minute
const galleryLimiter = createRateLimiter(
  1 * 60 * 1000, 
  process.env.NODE_ENV === 'production' ? 100 : 300, 
  true
) // 100 in production, 300 in development per minute, skip successful

app.use('/api', generalLimiter)
app.use('/api/discovery', searchLimiter)
app.use('/api/gallery', galleryLimiter)

// Body parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// API Routes with creative naming system
app.use('/api/health', healthRoutes)                    // Health checks
app.use('/api/auth', authRoutes)                        // User authentication & registration
app.use('/api/gallery', galleryRoutes)                  // Gallery sources (previously booru)
app.use('/api/discovery', discoveryRoutes)              // Tag discovery & search
app.use('/api/media', mediaRoutes)                      // Media content
app.use('/api/collections', collectionsRoutes)          // User collections
app.use('/api/bookmarks', simpleBookmarksRoutes)        // Simple bookmarks system - NO CACHE
app.use('/api/monitoring', monitoringRoutes)            // Circuit breakers and system monitoring

// Welcome message for API root
app.get('/api', (req, res) => {
  res.json({
    message: '🎨 Welcome to Rule-34 App API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/login',
      register: '/api/auth/register',
      gallery: '/api/gallery/:source/feed',
      discovery: '/api/discovery/tags/search',
      media: '/api/media/:id',
      collections: '/api/collections/user/:userId',
      health: '/api/health',
      monitoring: '/api/monitoring/health-detailed',
      circuitBreakers: '/api/monitoring/circuit-breakers'
    },
    documentation: `${req.protocol}://${req.get('host')}/api/health`
  })
})

// Error handling
app.use(notFoundHandler)
app.use(errorHandler)

// Server startup with creative messages
const PORT = process.env.PORT || 8081

app.listen(PORT, async () => {
  try {
    // Initialize database
    await initializeDatabase()
    
    // Initialize cache service
    const cache = getCacheService()
    
    // Warm up cache with popular endpoints and content
    await cache.warmCache([
      {
        key: 'gallery:sources',
        generator: async () => ({ sources: ['danbooru', 'e621', 'e926', 'e6ai', 'yandere'] }),
        ttl: 3600 * 24 // 24 hours for sources list
      },
      {
        key: 'posts:e621:{"tags":"score:>50","limit":20,"page":1,"sort":"score"}',
        generator: async () => {
          const { realApiService } = await import('./services/RealApiService')
          return realApiService.fetchPosts('e621', { tags: 'score:>50', limit: 20, page: 1, sort: 'score' })
        },
        ttl: 3600 * 2 // 2 hours for popular content
      },
      {
        key: 'posts:e6ai:{"tags":"score:>100","limit":20,"page":1,"sort":"score"}',
        generator: async () => {
          const { realApiService } = await import('./services/RealApiService')
          return realApiService.fetchPosts('e6ai', { tags: 'score:>100', limit: 20, page: 1, sort: 'score' })
        },
        ttl: 3600 * 2 // 2 hours for popular content
      },
      {
        key: 'posts:yandere:{"tags":"order:popular_1d","limit":20,"page":1,"sort":"score"}',
        generator: async () => {
          const { realApiService } = await import('./services/RealApiService')
          return realApiService.fetchPosts('yandere', { tags: 'order:popular_1d', limit: 20, page: 1, sort: 'score' })
        },
        ttl: 3600 * 2 // 2 hours for popular content
      }
    ])

    console.log(`🚀 Rule-34 App API blazing on port ${PORT}`)
    console.log(`📚 API Explorer: http://localhost:${PORT}/api`)
    console.log(`🌟 Environment: ${process.env.NODE_ENV || 'development'}`)
    console.log(`💾 Database: SQLite initialized`)
    console.log(`🗄️ Cache: Multi-layer caching ready`)
    console.log(`🎨 Ready to serve epic content with premium features!`)
  } catch (error) {
    console.error('❌ Failed to initialize application:', error)
    process.exit(1)
  }
})

export default app

