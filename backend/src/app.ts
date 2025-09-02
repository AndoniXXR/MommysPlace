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

const app = express()

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" } // Allow cross-origin images
}))

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? [config.frontend.url]
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization']
}))

// Compression and logging
app.use(compression())
app.use(morgan('combined'))

// Rate limiting with creative message
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: '🚀 Whoa there, speed racer! Too many requests. Take a coffee break and try again.',
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api', limiter)

// Body parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// API Routes with creative naming system
app.use('/api/health', healthRoutes)                    // Health checks
app.use('/api/gallery', galleryRoutes)                  // Gallery sources (previously booru)
app.use('/api/discovery', discoveryRoutes)              // Tag discovery & search
app.use('/api/media', mediaRoutes)                      // Media content
app.use('/api/collections', collectionsRoutes)          // User collections

// Welcome message for API root
app.get('/api', (req, res) => {
  res.json({
    message: '🎨 Welcome to Rule-34 App API',
    version: '1.0.0',
    endpoints: {
      gallery: '/api/gallery/:source/feed',
      discovery: '/api/discovery/tags/search',
      media: '/api/media/:id',
      collections: '/api/collections/user/:userId',
      health: '/api/health'
    },
    documentation: `${req.protocol}://${req.get('host')}/api/health`
  })
})

// Error handling
app.use(notFoundHandler)
app.use(errorHandler)

// Server startup with creative messages
const PORT = process.env.PORT || 3003

app.listen(PORT, async () => {
  try {
    // Initialize database
    await initializeDatabase()
    
    // Initialize cache service
    const cache = getCacheService()
    
    // Warm up cache with popular endpoints
    await cache.warmCache([
      {
        key: 'gallery:sources',
        generator: async () => ({ sources: ['danbooru', 'gelbooru'] }),
        ttl: 3600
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

