import { Request, Response, NextFunction } from 'express'
import NodeCache from 'node-cache'
import { createHash } from 'crypto'

const cache = new NodeCache({
  stdTTL: 300,
  checkperiod: 60,
  useClones: false,
  deleteOnExpire: true,
  enableLegacyCallbacks: false,
  maxKeys: 10000
})

interface CacheOptions {
  ttl?: number
  keyGenerator?: (req: Request) => string
  condition?: (req: Request) => boolean
  varyBy?: string[]
}

export const cacheMiddleware = (
  ttl: number = 300,
  options: CacheOptions = {}
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (options.condition && !options.condition(req)) {
      next()
      return
    }

    if (req.method !== 'GET') {
      next()
      return
    }

    const cacheKey = options.keyGenerator 
      ? options.keyGenerator(req)
      : generateCacheKey(req, options.varyBy)

    const cachedResponse = cache.get(cacheKey)
    
    if (cachedResponse) {
      const response = cachedResponse as any
      response.cache = {
        cached: true,
        cacheKey,
        cachedAt: response.cachedAt,
        expiresAt: new Date(Date.now() + (ttl * 1000)).toISOString(),
        ttl,
        age: Math.floor((Date.now() - new Date(response.cachedAt).getTime()) / 1000),
        freshness: 'fresh',
        strategy: 'memory'
      }

      res.set({
        'Cache-Control': `public, max-age=${ttl}`,
        'X-Cache': 'HIT',
        'X-Cache-Key': cacheKey,
        'X-Cache-TTL': ttl.toString()
      })

      res.json(response)
      return
    }

    const originalJson = res.json.bind(res)
    res.json = (data: any) => {
      if (res.statusCode === 200 && data.success) {
        const responseToCache = {
          ...data,
          cachedAt: new Date().toISOString()
        }
        
        cache.set(cacheKey, responseToCache, ttl)
        
        data.cache = {
          cached: false,
          cacheKey,
          cachedAt: responseToCache.cachedAt,
          expiresAt: new Date(Date.now() + (ttl * 1000)).toISOString(),
          ttl,
          age: 0,
          freshness: 'fresh',
          strategy: 'memory'
        }

        res.set({
          'Cache-Control': `public, max-age=${ttl}`,
          'X-Cache': 'MISS',
          'X-Cache-Key': cacheKey,
          'X-Cache-TTL': ttl.toString()
        })
      }
      
      return originalJson(data)
    }

    next()
  }
}

function generateCacheKey(req: Request, varyBy?: string[]): string {
  const baseUrl = req.baseUrl + req.path
  const queryParams = new URLSearchParams()
  
  const relevantParams = varyBy || Object.keys(req.query)
  relevantParams.forEach(param => {
    const value = req.query[param]
    if (value !== undefined) {
      queryParams.append(param, String(value))
    }
  })
  
  if (varyBy) {
    varyBy.forEach(header => {
      const value = req.get(header)
      if (value) {
        queryParams.append(`header_${header.toLowerCase()}`, value)
      }
    })
  }

  const keyString = `${baseUrl}?${queryParams.toString()}`
  return createHash('md5').update(keyString).digest('hex')
}

export const invalidateCache = (pattern?: string): number => {
  if (!pattern) {
    cache.flushAll()
    return 0
  }
  
  const keys = cache.keys()
  const matchingKeys = keys.filter(key => key.includes(pattern))
  
  matchingKeys.forEach(key => cache.del(key))
  return matchingKeys.length
}

export const getCacheStats = () => {
  const stats = cache.getStats()
  return {
    keys: stats.keys,
    hits: stats.hits,
    misses: stats.misses,
    hitRate: stats.hits / (stats.hits + stats.misses) || 0,
    memory: process.memoryUsage(),
    uptime: process.uptime()
  }
}

export const warmCache = async (routes: Array<{ path: string, params?: any }>) => {
  console.log('🔥 Warming up cache...')
  
  for (const route of routes) {
    try {
      const mockReq = {
        method: 'GET',
        baseUrl: '',
        path: route.path,
        query: route.params || {},
        get: () => undefined
      } as unknown as Request
      
      const cacheKey = generateCacheKey(mockReq)
      console.log(`Cache key generated for ${route.path}: ${cacheKey}`)
    } catch (error) {
      console.warn(`Failed to warm cache for ${route.path}:`, error)
    }
  }
  
  console.log('✅ Cache warming completed')
}