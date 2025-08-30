import dotenv from 'dotenv'

dotenv.config()

interface DatabaseConfig {
  type: 'sqlite' | 'postgresql' | 'mysql' | 'mongodb'
  host?: string
  port?: number
  database: string
  username?: string
  password?: string
  ssl?: boolean
  connectionLimit?: number
}

interface CacheConfig {
  redis?: {
    host: string
    port: number
    password?: string
    db: number
    ttl: number
  }
  memory: {
    max: number
    ttl: number
  }
}

interface SecurityConfig {
  jwt: {
    secret: string
    expiresIn: string
    refreshExpiresIn: string
  }
  cors: {
    origins: string[]
    credentials: boolean
  }
  rateLimit: {
    windowMs: number
    max: number
    skipSuccessfulRequests: boolean
  }
  helmet: {
    contentSecurityPolicy: boolean
    crossOriginEmbedderPolicy: boolean
  }
}

interface ApiConfig {
  sources: {
    danbooru: {
      baseUrl: string
      apiKey?: string
      rateLimit: number
      timeout: number
    }
    gelbooru: {
      baseUrl: string
      apiKey?: string
      rateLimit: number
      timeout: number
    }
  }
  imageProcessing: {
    enabled: boolean
    maxSize: number
    formats: string[]
    quality: number
  }
}

interface Config {
  server: {
    port: number
    host: string
    env: 'development' | 'production' | 'test'
    trustProxy: boolean
  }
  database: DatabaseConfig
  cache: CacheConfig
  security: SecurityConfig
  api: ApiConfig
  frontend: {
    url: string
  }
  logging: {
    level: 'error' | 'warn' | 'info' | 'debug'
    file: boolean
    console: boolean
  }
  monitoring: {
    enabled: boolean
    endpoint?: string
    apiKey?: string
  }
}

const isDevelopment = process.env.NODE_ENV === 'development'
const isProduction = process.env.NODE_ENV === 'production'
const isTest = process.env.NODE_ENV === 'test'

export const config: Config = {
  server: {
    port: parseInt(process.env.PORT || '3003'),
    host: process.env.HOST || '0.0.0.0',
    env: (process.env.NODE_ENV as any) || 'development',
    trustProxy: isProduction
  },

  database: {
    type: (process.env.DB_TYPE as any) || 'sqlite',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || './data/rule34app.db',
    username: process.env.DB_USER || 'rule34app',
    password: process.env.DB_PASS || 'development_password',
    ssl: isProduction,
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10')
  },

  cache: {
    redis: process.env.REDIS_URL ? {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB || '0'),
      ttl: parseInt(process.env.REDIS_TTL || '300')
    } : undefined,
    memory: {
      max: parseInt(process.env.MEMORY_CACHE_MAX || '1000'),
      ttl: parseInt(process.env.MEMORY_CACHE_TTL || '300')
    }
  },

  security: {
    jwt: {
      secret: process.env.JWT_SECRET || 'development_jwt_secret_change_in_production',
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
    },
    cors: {
      origins: process.env.CORS_ORIGINS?.split(',') || [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://rule34app.vercel.app'
      ],
      credentials: true
    },
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
      skipSuccessfulRequests: false
    },
    helmet: {
      contentSecurityPolicy: !isDevelopment,
      crossOriginEmbedderPolicy: false
    }
  },

  api: {
    sources: {
      danbooru: {
        baseUrl: process.env.DANBOORU_URL || 'https://danbooru.donmai.us',
        apiKey: process.env.DANBOORU_API_KEY || undefined,
        rateLimit: parseInt(process.env.DANBOORU_RATE_LIMIT || '2'),
        timeout: parseInt(process.env.DANBOORU_TIMEOUT || '10000')
      },
      gelbooru: {
        baseUrl: process.env.GELBOORU_URL || 'https://gelbooru.com',
        apiKey: process.env.GELBOORU_API_KEY || undefined,
        rateLimit: parseInt(process.env.GELBOORU_RATE_LIMIT || '1'),
        timeout: parseInt(process.env.GELBOORU_TIMEOUT || '10000')
      }
    },
    imageProcessing: {
      enabled: process.env.IMAGE_PROCESSING_ENABLED === 'true',
      maxSize: parseInt(process.env.IMAGE_MAX_SIZE || '10485760'), // 10MB
      formats: (process.env.IMAGE_FORMATS || 'jpg,jpeg,png,webp,gif').split(','),
      quality: parseInt(process.env.IMAGE_QUALITY || '80')
    }
  },

  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:3000'
  },

  logging: {
    level: (process.env.LOG_LEVEL as any) || (isDevelopment ? 'debug' : 'info'),
    file: process.env.LOG_FILE === 'true' || isProduction,
    console: !isTest
  },

  monitoring: {
    enabled: process.env.MONITORING_ENABLED === 'true',
    endpoint: process.env.MONITORING_ENDPOINT || undefined,
    apiKey: process.env.MONITORING_API_KEY || undefined
  }
}

export const validateConfig = (): boolean => {
  const requiredEnvVars = isProduction ? [
    'JWT_SECRET',
    'DB_HOST',
    'DB_USER', 
    'DB_PASS',
    'FRONTEND_URL'
  ] : []

  const missing = requiredEnvVars.filter(envVar => !process.env[envVar])

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing)
    return false
  }

  if (config.security.jwt.secret === 'development_jwt_secret_change_in_production' && isProduction) {
    console.error('❌ JWT_SECRET must be changed in production!')
    return false
  }

  console.log('✅ Configuration validated successfully')
  console.log('🌍 Environment:', config.server.env)
  console.log('🚀 Server will run on:', `${config.server.host}:${config.server.port}`)
  console.log('💾 Database:', config.database.type)
  console.log('🗄️ Cache:', config.cache.redis ? 'Redis + Memory' : 'Memory only')
  
  return true
}

export const getApiUrl = (path: string = ''): string => {
  const baseUrl = `http://${config.server.host}:${config.server.port}`
  return `${baseUrl}/api${path}`
}

export const isDev = isDevelopment
export const isProd = isProduction
export const isTestEnv = isTest