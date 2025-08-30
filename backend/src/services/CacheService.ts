import NodeCache from 'node-cache'
import { createHash } from 'crypto'
import { getDatabase } from '../database/Database'

export interface CacheStats {
  memoryHits: number
  memoryMisses: number
  databaseHits: number
  databaseMisses: number
  hitRate: number
  totalRequests: number
  averageResponseTime: number
  memoryUsage: {
    used: number
    max: number
    percentage: number
  }
}

export interface CacheOptions {
  ttl?: number
  skipCache?: boolean
  refreshCache?: boolean
  tags?: string[]
  priority?: 'low' | 'medium' | 'high'
}

export class CacheService {
  private memoryCache: NodeCache
  private db = getDatabase()
  private stats = {
    memoryHits: 0,
    memoryMisses: 0,
    databaseHits: 0,
    databaseMisses: 0,
    totalResponseTime: 0,
    requestCount: 0
  }

  constructor() {
    this.memoryCache = new NodeCache({
      stdTTL: 300, // 5 minutes default
      checkperiod: 60, // Check for expired keys every minute
      useClones: false,
      deleteOnExpire: true,
      maxKeys: 10000
    })

    // Set up cache cleanup interval
    setInterval(() => this.cleanup(), 5 * 60 * 1000) // Every 5 minutes
  }

  async get<T>(key: string, options: CacheOptions = {}): Promise<T | null> {
    const startTime = Date.now()

    if (options.skipCache) {
      return null
    }

    const normalizedKey = this.normalizeKey(key)

    // Try memory cache first
    const memoryResult = this.memoryCache.get<T>(normalizedKey)
    if (memoryResult !== undefined) {
      this.stats.memoryHits++
      this.recordResponseTime(startTime)
      return memoryResult
    }
    
    this.stats.memoryMisses++

    // Try database cache
    try {
      const dbResult = await this.getFromDatabase<T>(normalizedKey)
      if (dbResult !== null) {
        // Store in memory cache for faster future access
        this.memoryCache.set(normalizedKey, dbResult, options.ttl)
        this.stats.databaseHits++
        this.recordResponseTime(startTime)
        return dbResult
      }
    } catch (error) {
      console.warn('Database cache error:', error)
    }

    this.stats.databaseMisses++
    this.recordResponseTime(startTime)
    return null
  }

  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
    const normalizedKey = this.normalizeKey(key)
    const ttl = options.ttl || 300

    // Store in memory cache
    this.memoryCache.set(normalizedKey, value, ttl)

    // Store in database cache for persistence
    try {
      await this.storeInDatabase(normalizedKey, value, ttl, options)
    } catch (error) {
      console.warn('Database cache storage error:', error)
    }
  }

  async delete(key: string): Promise<void> {
    const normalizedKey = this.normalizeKey(key)
    
    // Delete from memory
    this.memoryCache.del(normalizedKey)
    
    // Delete from database
    try {
      await this.db.run('DELETE FROM cache_entries WHERE key = ?', [normalizedKey])
    } catch (error) {
      console.warn('Database cache deletion error:', error)
    }
  }

  async deleteByPattern(pattern: string): Promise<number> {
    let deletedCount = 0

    // Delete from memory cache
    const memoryKeys = this.memoryCache.keys()
    const matchingKeys = memoryKeys.filter(key => key.includes(pattern))
    
    matchingKeys.forEach(key => {
      this.memoryCache.del(key)
      deletedCount++
    })

    // Delete from database cache
    try {
      const result = await this.db.run(
        'DELETE FROM cache_entries WHERE key LIKE ?',
        [`%${pattern}%`]
      )
      deletedCount += result.changes || 0
    } catch (error) {
      console.warn('Database cache pattern deletion error:', error)
    }

    return deletedCount
  }

  async deleteByTags(tags: string[]): Promise<number> {
    let deletedCount = 0

    try {
      for (const tag of tags) {
        const result = await this.db.run(
          'DELETE FROM cache_entries WHERE tags LIKE ?',
          [`%${tag}%`]
        )
        deletedCount += result.changes || 0
      }

      // Clear memory cache (simpler approach for tagged deletion)
      this.memoryCache.flushAll()
    } catch (error) {
      console.warn('Database cache tag deletion error:', error)
    }

    return deletedCount
  }

  async clear(): Promise<void> {
    // Clear memory cache
    this.memoryCache.flushAll()

    // Clear database cache
    try {
      await this.db.run('DELETE FROM cache_entries')
    } catch (error) {
      console.warn('Database cache clear error:', error)
    }
  }

  getStats(): CacheStats {
    const totalRequests = this.stats.requestCount
    const totalHits = this.stats.memoryHits + this.stats.databaseHits
    const hitRate = totalRequests > 0 ? totalHits / totalRequests : 0
    const avgResponseTime = totalRequests > 0 ? this.stats.totalResponseTime / totalRequests : 0

    const memoryStats = this.memoryCache.getStats()
    const memoryUsage = process.memoryUsage()

    return {
      memoryHits: this.stats.memoryHits,
      memoryMisses: this.stats.memoryMisses,
      databaseHits: this.stats.databaseHits,
      databaseMisses: this.stats.databaseMisses,
      hitRate,
      totalRequests,
      averageResponseTime: avgResponseTime,
      memoryUsage: {
        used: memoryUsage.heapUsed,
        max: memoryUsage.heapTotal,
        percentage: (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100
      }
    }
  }

  async warmCache(keys: Array<{ key: string; generator: () => Promise<any>; ttl?: number }>): Promise<void> {
    console.log('🔥 Warming cache with', keys.length, 'keys...')

    const promises = keys.map(async ({ key, generator, ttl }) => {
      try {
        const existing = await this.get(key)
        if (existing === null) {
          const value = await generator()
          await this.set(key, value, { ttl })
        }
      } catch (error) {
        console.warn(`Cache warming failed for key ${key}:`, error)
      }
    })

    await Promise.allSettled(promises)
    console.log('✅ Cache warming completed')
  }

  private async getFromDatabase<T>(key: string): Promise<T | null> {
    const row = await this.db.get(
      'SELECT data, expires_at FROM cache_entries WHERE key = ? AND expires_at > datetime("now")',
      [key]
    )

    if (row) {
      return JSON.parse((row as any).data)
    }

    return null
  }

  private async storeInDatabase<T>(key: string, value: T, ttl: number, options: CacheOptions): Promise<void> {
    const expiresAt = new Date(Date.now() + ttl * 1000).toISOString()
    const tags = JSON.stringify(options.tags || [])
    const priority = options.priority || 'medium'

    // Create cache_entries table if it doesn't exist
    await this.db.run(`
      CREATE TABLE IF NOT EXISTS cache_entries (
        key TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        tags TEXT DEFAULT '[]',
        priority TEXT DEFAULT 'medium',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL
      )
    `)

    await this.db.run(
      'INSERT OR REPLACE INTO cache_entries (key, data, tags, priority, expires_at) VALUES (?, ?, ?, ?, ?)',
      [key, JSON.stringify(value), tags, priority, expiresAt]
    )
  }

  private normalizeKey(key: string): string {
    // Create a consistent, safe key format
    return createHash('md5').update(key).digest('hex')
  }

  private recordResponseTime(startTime: number): void {
    const responseTime = Date.now() - startTime
    this.stats.totalResponseTime += responseTime
    this.stats.requestCount++
  }

  private async cleanup(): Promise<void> {
    try {
      // Clean expired entries from database
      await this.db.run('DELETE FROM cache_entries WHERE expires_at <= datetime("now")')

      // Clean low-priority entries if cache is getting full
      const cacheSize = await this.db.get('SELECT COUNT(*) as count FROM cache_entries')
      const maxSize = 50000

      if ((cacheSize as any)?.count > maxSize) {
        await this.db.run(`
          DELETE FROM cache_entries 
          WHERE key IN (
            SELECT key FROM cache_entries 
            WHERE priority = 'low' 
            ORDER BY created_at ASC 
            LIMIT ?
          )
        `, [Math.floor(maxSize * 0.1)]) // Remove 10% of low priority items
      }

      // Reset stats periodically to prevent overflow
      if (this.stats.requestCount > 1000000) {
        this.stats = {
          memoryHits: 0,
          memoryMisses: 0,
          databaseHits: 0,
          databaseMisses: 0,
          totalResponseTime: 0,
          requestCount: 0
        }
      }
    } catch (error) {
      console.warn('Cache cleanup error:', error)
    }
  }

  // Advanced caching strategies
  async getOrSet<T>(
    key: string,
    generator: () => Promise<T>,
    options: CacheOptions = {}
  ): Promise<T> {
    if (options.refreshCache) {
      const value = await generator()
      await this.set(key, value, options)
      return value
    }

    const cached = await this.get<T>(key, options)
    if (cached !== null) {
      return cached
    }

    const value = await generator()
    await this.set(key, value, options)
    return value
  }

  async mget<T>(keys: string[]): Promise<Map<string, T>> {
    const results = new Map<string, T>()
    
    const promises = keys.map(async key => {
      const value = await this.get<T>(key)
      if (value !== null) {
        results.set(key, value)
      }
    })

    await Promise.all(promises)
    return results
  }

  async mset<T>(entries: Array<{ key: string; value: T; options?: CacheOptions }>): Promise<void> {
    const promises = entries.map(({ key, value, options }) =>
      this.set(key, value, options || {})
    )

    await Promise.all(promises)
  }
}

let cacheInstance: CacheService | null = null

export const getCacheService = (): CacheService => {
  if (!cacheInstance) {
    cacheInstance = new CacheService()
  }
  return cacheInstance
}