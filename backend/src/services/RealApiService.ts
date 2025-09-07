import axios from 'axios'
import NodeCache from 'node-cache'
import * as cheerio from 'cheerio'
import { circuitBreaker } from './CircuitBreakerService'

interface BooruPost {
  id: number | string
  preview_url: string
  sample_url: string
  file_url: string
  score: number
  rating: string
  tags: string | string[]
  tag_categories?: {
    general?: string[]
    artist?: string[]
    character?: string[]
    copyright?: string[]
    species?: string[]
    meta?: string[]
    lore?: string[]
  }
  width: number
  height: number
}

interface ApiConfig {
  baseUrl: string
  endpoints: {
    posts: string
  }
  rateLimitDelay: number
  headers?: Record<string, string>
}

export class RealApiService {
  private cache: NodeCache
  private lastRequestTime: Map<string, number>
  private requestQueue: Map<string, Promise<BooruPost[]>>

  private configs: Record<string, ApiConfig> = {
    'danbooru': {
      baseUrl: 'https://danbooru.donmai.us',
      endpoints: {
        posts: '/posts.json'
      },
      rateLimitDelay: 1000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    },
    'e6ai': {
      baseUrl: 'https://e6ai.net',
      endpoints: {
        posts: '/posts.json'
      },
      rateLimitDelay: 500, // 2 requests per second max
      headers: {
        'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)',
        'Accept': 'application/json'
      }
    },
    'e621': {
      baseUrl: 'https://e621.net',
      endpoints: {
        posts: '/posts.json'
      },
      rateLimitDelay: 2000,
      headers: {
        'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)'
      }
    },
    'e926': {
      baseUrl: 'https://e926.net',
      endpoints: {
        posts: '/posts.json'
      },
      rateLimitDelay: 2000,
      headers: {
        'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)'
      }
    },
    'yandere': {
      baseUrl: 'https://yande.re',
      endpoints: {
        posts: '/post.json'
      },
      rateLimitDelay: 1500,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    },
  }

  constructor() {
    this.cache = new NodeCache({ stdTTL: 3600, checkperiod: 300 }) // 1 hour cache
    this.lastRequestTime = new Map()
    this.requestQueue = new Map() // Prevent duplicate concurrent requests
  }

  private async rateLimit(source: string): Promise<void> {
    const config = this.configs[source]
    if (!config) return

    const lastRequest = this.lastRequestTime.get(source) || 0
    const timeSinceLastRequest = Date.now() - lastRequest
    
    if (timeSinceLastRequest < config.rateLimitDelay) {
      const waitTime = config.rateLimitDelay - timeSinceLastRequest
      console.log(`Rate limiting ${source}: waiting ${waitTime}ms`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
    
    this.lastRequestTime.set(source, Date.now())
  }

  public async fetchPosts(source: string, options: {
    tags?: string
    limit?: number
    page?: number
    category?: string
    sort?: string
    rating?: string
    quality?: string
  } = {}): Promise<BooruPost[]> {
    console.log('🔍 RealApiService.fetchPosts called with options:', JSON.stringify(options, null, 2))
    const cacheKey = `posts:${source}:${JSON.stringify(options)}`
    
    // Check cache first
    const cached = this.cache.get<BooruPost[]>(cacheKey)
    if (cached) {
      console.log(`✅ Cache hit for ${cacheKey}`)
      return cached
    }

    // Check if same request is already in progress (deduplication)
    if (this.requestQueue.has(cacheKey)) {
      console.log(`🔄 Request already in progress, waiting for result: ${cacheKey}`)
      return await this.requestQueue.get(cacheKey)!
    }

    const config = this.configs[source]
    if (!config) {
      throw new Error(`Unsupported source: ${source}`)
    }

    // Create the promise and add it to queue
    const requestPromise = this.executeRequestWithRetry(source, config, options, cacheKey)
    this.requestQueue.set(cacheKey, requestPromise)

    try {
      const posts = await requestPromise
      return posts
    } finally {
      // Remove from queue when done (success or failure)
      this.requestQueue.delete(cacheKey)
    }
  }

  private async executeRequestWithRetry(source: string, config: ApiConfig, options: any, cacheKey: string, maxRetries: number = 3): Promise<BooruPost[]> {
    let lastError: any
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.rateLimit(source)
        
        let posts: BooruPost[] = []
        
        console.log(`📡 Fetching real data from ${source} API (attempt ${attempt}/${maxRetries})`)
        
        // Use circuit breaker for external API calls
        posts = await circuitBreaker.execute(
          `api-${source}`,
          async () => {
            if (source === 'danbooru') {
              return await this.fetchDanbooruPosts(config, options)
            } else if (source === 'e6ai') {
              return await this.fetchE6aiPosts(config, options)
            } else if (source === 'e621') {
              return await this.fetchE621Posts(config, options)
            } else if (source === 'e926') {
              return await this.fetchE621Posts(config, options)
            } else if (source === 'yandere') {
              return await this.fetchYanderePosts(config, options)
            }
            return []
          },
          // Fallback to empty array when circuit is open
          async () => {
            console.log(`💾 Using fallback (empty array) for ${source} due to circuit breaker`)
            return []
          }
        )

        // Cache the results with intelligent TTL
        const ttl = this.getIntelligentTTL(options)
        this.cache.set(cacheKey, posts, ttl)
        console.log(`✅ Fetched ${posts.length} real posts from ${source} (cached for ${ttl}s)`)
        
        return posts
      } catch (error: any) {
        lastError = error
        console.warn(`⚠️ Attempt ${attempt}/${maxRetries} failed for ${source}:`, error.message)
        
        // If it's a rate limit error, wait longer
        if (error.response?.status === 429 || error.response?.status === 409) {
          const waitTime = Math.pow(2, attempt) * 1000 // Exponential backoff: 2s, 4s, 8s
          console.log(`⏳ Rate limited, waiting ${waitTime}ms before retry...`)
          await new Promise(resolve => setTimeout(resolve, waitTime))
        } else if (attempt < maxRetries) {
          // For other errors, shorter wait
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
        }
      }
    }

    console.error(`❌ All ${maxRetries} attempts failed for ${source}:`, lastError?.message)
    return [] // Return empty array instead of throwing
  }

  private getIntelligentTTL(options: any): number {
    // More popular/common searches get longer cache times
    const baseTTL = 3600 // 1 hour
    
    // Popular tags and sorts cache longer
    const popularTags = ['pokemon', 'anime', 'furry', 'dragon', 'cat', 'dog']
    const isPopularTag = options.tags && popularTags.some(tag => options.tags.toLowerCase().includes(tag))
    
    if (isPopularTag) return baseTTL * 2 // 2 hours
    if (options.sort === 'score' || options.sort === 'recent') return baseTTL * 1.5 // 1.5 hours
    if (options.page && options.page > 5) return baseTTL * 0.5 // 30 minutes for deep pages
    
    return baseTTL
  }

  private async fetchDanbooruPosts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    const params = new URLSearchParams({
      limit: (options.limit || 20).toString(),
      page: (options.page || 1).toString()
    })

    // Build tags array
    const tagParts: string[] = []
    
    // Add base tags
    if (options.tags) {
      tagParts.push(options.tags)
    }

    // Add sort parameter as Danbooru order tag (only if no order is already specified)
    const hasOrderTag = options.tags && options.tags.includes('order:')
    if (options.sort && !hasOrderTag) {
      if (options.sort === 'score') {
        tagParts.push('order:score')
      } else if (options.sort === 'random') {
        tagParts.push('order:random')
      } else if (options.sort === 'recent') {
        tagParts.push('order:id_desc')
      }
    }

    // Add rating filter
    if (options.rating) {
      if (options.rating === 'safe') {
        tagParts.push('rating:general')
      } else if (options.rating === 'mature') {
        tagParts.push('rating:questionable')
      } else if (options.rating === 'explicit') {
        tagParts.push('rating:explicit')
      }
    }

    // Add quality/score filter
    if (options.quality) {
      tagParts.push(`score:${options.quality}`)
    }

    // Map category to appropriate tags for Danbooru (legacy support)
    if (options.category) {
      const categoryTagMap: Record<string, string> = {
        'Top posts': 'order:score',
        'Trending posts': 'order:favcount',
        'Animated (video)': 'animated',
        'Safe': 'rating:g',
        'Questionable': 'rating:q',
        'Explicit': 'rating:e'
      }
      const tags = categoryTagMap[options.category] || options.category.toLowerCase().replace(/\s+/g, '_')
      if (tags) {
        tagParts.push(tags)
      }
    }

    // Add combined tags to params
    if (tagParts.length > 0) {
      params.append('tags', tagParts.join(' '))
    }

    const url = `${config.baseUrl}${config.endpoints.posts}?${params.toString()}`
    
    console.log(`Fetching from Danbooru: ${url}`)
    
    try {
      const response = await axios.get(url, {
        headers: config.headers,
        timeout: 15000
      })

      console.log(`Danbooru response status: ${response.status}`)

      // Danbooru returns direct array of posts
      if (Array.isArray(response.data)) {
        const validPosts = response.data.filter((post: any) => {
          return post.file_url && post.media_asset
        }).map((post: any) => {
          const allTags = (post.tag_string || '').split(' ').filter(Boolean)
          return {
            id: post.id,
            preview_url: post.media_asset?.variants?.find((v: any) => v.type === '180x180')?.url || 
                         post.media_asset?.variants?.find((v: any) => v.type === '360x360')?.url ||
                         post.file_url,
            sample_url: post.media_asset?.variants?.find((v: any) => v.type === '720x720')?.url || 
                        post.large_file_url || post.file_url,
            file_url: post.file_url,
            score: post.score || 0,
            rating: this.mapDanbooruRating(post.rating),
            tags: allTags,
            tag_categories: {
              general: allTags.slice(0, post.tag_count_general || 0),
              artist: allTags.slice(post.tag_count_general || 0, (post.tag_count_general || 0) + (post.tag_count_artist || 0)),
              character: [], // Would need additional API call for detailed categorization
              copyright: [], // Would need additional API call for detailed categorization
              species: [],
              meta: allTags.slice(-Math.min(post.tag_count_meta || 0, 5)), // Last few tags are usually meta
              lore: []
            },
            width: post.image_width || 800,
            height: post.image_height || 600
          }
        })
        
        console.log(`Found ${validPosts.length} valid posts from Danbooru`)
        return validPosts
      }

      return []
    } catch (error: any) {
      console.error('Error fetching Danbooru posts:', error.message)
      return []
    }
  }

  private mapDanbooruRating(rating: string): string {
    const ratingMap: Record<string, string> = {
      'g': 'safe',
      's': 'safe',
      'q': 'questionable', 
      'e': 'explicit'
    }
    return ratingMap[rating] || 'safe'
  }

  private mapRating(rating: string): string {
    // Generic rating mapper for various booru sites
    const normalizedRating = rating.toLowerCase()
    
    if (['safe', 's', 'g', 'general'].includes(normalizedRating)) {
      return 'safe'
    } else if (['questionable', 'q', 'suggestive', 'mature'].includes(normalizedRating)) {
      return 'questionable'
    } else if (['explicit', 'e', 'nsfw', 'adult'].includes(normalizedRating)) {
      return 'explicit'
    }
    
    return 'questionable' // Default fallback
  }


  private async fetchE621Posts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    const params = new URLSearchParams({
      limit: (options.limit || 20).toString(),
      page: (options.page || 1).toString()
    })

    // Build tags array for E621
    const tagParts: string[] = []
    
    // Add base tags
    if (options.tags) {
      tagParts.push(options.tags)
    }

    // Add sort parameter as E621 order tag
    if (options.sort) {
      if (options.sort === 'score') {
        tagParts.push('order:score')
      } else if (options.sort === 'random') {
        tagParts.push('order:random')
      } else if (options.sort === 'recent') {
        tagParts.push('order:id_desc')
      }
    }

    // Add rating filter for E621
    if (options.rating) {
      if (options.rating === 'safe') {
        tagParts.push('rating:safe')
      } else if (options.rating === 'mature') {
        tagParts.push('rating:questionable')
      } else if (options.rating === 'explicit') {
        tagParts.push('rating:explicit')
      }
    }

    // Add quality/score filter
    if (options.quality) {
      tagParts.push(`score:${options.quality}`)
    }

    // Map category to appropriate tags for E621 (legacy support)
    if (options.category) {
      const categoryTagMap: Record<string, string> = {
        'Top posts': 'order:score',
        'Trending posts': 'order:favcount',
        'Animated (video)': 'animated',
        'Gay': 'male/male',
        'Pokemon': 'pokemon'
      }
      const tags = categoryTagMap[options.category] || options.category.toLowerCase().replace(/\s+/g, '_')
      if (tags) {
        tagParts.push(tags)
      }
    }

    // Add combined tags to params
    if (tagParts.length > 0) {
      params.append('tags', tagParts.join(' '))
    }

    const url = `${config.baseUrl}${config.endpoints.posts}?${params.toString()}`
    
    console.log(`Fetching from E621: ${url}`)
    
    const response = await axios.get(url, {
      headers: config.headers,
      timeout: 15000
    })

    console.log(`E621 response status: ${response.status}`)

    if (response.data && Array.isArray(response.data.posts)) {
      const validPosts = response.data.posts.filter((post: any) => 
        post.preview?.url && post.file?.url
      ).map((post: any) => ({
        id: post.id,
        preview_url: post.preview.url,
        sample_url: post.sample?.url || post.file.url,
        file_url: post.file.url,
        score: post.score?.total || 0,
        rating: post.rating || 'safe',
        tags: [
          ...(post.tags?.general || []),
          ...(post.tags?.species || []),
          ...(post.tags?.character || [])
        ],
        tag_categories: {
          general: post.tags?.general || [],
          artist: post.tags?.artist || [],
          character: post.tags?.character || [],
          copyright: post.tags?.copyright || [],
          species: post.tags?.species || [],
          meta: post.tags?.meta || [],
          lore: post.tags?.lore || []
        },
        width: post.file?.width || 800,
        height: post.file?.height || 600
      }))
      
      console.log(`Found ${validPosts.length} valid posts from E621`)
      return validPosts
    }

    return []
  }



  private async fetchE6aiPosts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    const params = new URLSearchParams({
      limit: (options.limit || 20).toString(),
      page: (options.page || 1).toString()
    })

    // Build tags array for E6AI (similar to E621 format)
    const tagParts: string[] = []
    
    // Add base tags
    if (options.tags) {
      tagParts.push(options.tags)
    }

    // Add sort parameter for E6AI (uses E621-like format)
    if (options.sort) {
      if (options.sort === 'score') {
        tagParts.push('order:score')
      } else if (options.sort === 'random') {
        tagParts.push('order:random')
      } else if (options.sort === 'recent') {
        tagParts.push('order:id_desc')
      }
    }

    // Add rating filter (E6AI likely uses E621-style ratings)
    if (options.rating) {
      if (options.rating === 'safe') {
        tagParts.push('rating:safe')
      } else if (options.rating === 'mature') {
        tagParts.push('rating:questionable')
      } else if (options.rating === 'explicit') {
        tagParts.push('rating:explicit')
      }
    }

    // Add quality/score filter
    if (options.quality) {
      tagParts.push(`score:${options.quality}`)
    }

    // Map category to appropriate tags for E6AI (legacy support)
    if (options.category) {
      const categoryTagMap: Record<string, string> = {
        'Top posts': 'order:score',
        'Trending posts': 'order:favcount', 
        'Animated (video)': 'animated',
        'AI Generated': 'ai_generated',
        'Furry': 'furry'
      }
      const tags = categoryTagMap[options.category] || options.category.toLowerCase().replace(/\s+/g, '_')
      if (tags) {
        tagParts.push(tags)
      }
    }

    // Add combined tags to params
    if (tagParts.length > 0) {
      params.append('tags', tagParts.join(' '))
    }

    const url = `${config.baseUrl}${config.endpoints.posts}?${params.toString()}`
    
    console.log(`Fetching from E6AI: ${url}`)
    
    try {
      const response = await axios.get(url, {
        headers: config.headers,
        timeout: 15000
      })

      console.log(`E6AI response status: ${response.status}`)

      // E6AI should follow e621-like structure
      if (response.data && Array.isArray(response.data.posts)) {
        const validPosts = response.data.posts.filter((post: any) => 
          post.preview?.url && post.file?.url
        ).map((post: any) => ({
          id: post.id,
          preview_url: post.preview.url,
          sample_url: post.sample?.url || post.file.url,
          file_url: post.file.url,
          score: post.score?.total || 0,
          rating: post.rating || 'explicit',
          tags: [
            ...(post.tags?.general || []),
            ...(post.tags?.species || []),
            ...(post.tags?.character || [])
          ],
          width: post.file?.width || 800,
          height: post.file?.height || 600
        }))
        
        console.log(`Found ${validPosts.length} valid posts from E6AI`)
        return validPosts
      }
      
      // If response doesn't have posts array, try direct array response
      if (Array.isArray(response.data)) {
        const validPosts = response.data.filter((post: any) => 
          (post.preview_url || post.preview?.url) && (post.file_url || post.file?.url)
        ).map((post: any) => ({
          id: post.id,
          preview_url: post.preview_url || post.preview?.url,
          sample_url: post.sample_url || post.sample?.url || post.file_url || post.file?.url,
          file_url: post.file_url || post.file?.url,
          score: post.score?.total || post.score || 0,
          rating: post.rating || 'explicit',
          tags: post.tags ? (Array.isArray(post.tags) ? post.tags : post.tags.split(' ')) : [],
          width: post.width || post.file?.width || 800,
          height: post.height || post.file?.height || 600
        }))
        
        console.log(`Found ${validPosts.length} valid posts from E6AI (direct array)`)
        return validPosts
      }

      return []
    } catch (error: any) {
      if (error.response?.status === 403) {
        console.warn('E6AI access forbidden. May need different approach or authentication.')
      }
      console.error('Error fetching E6AI posts:', error.message)
      return []
    }
  }

  private async fetchYanderePosts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    const params = new URLSearchParams({
      limit: (options.limit || 20).toString(),
      page: (options.page || 1).toString()
    })

    // Build tags array for Yande.re (uses space-separated tags)
    const tagParts: string[] = []
    
    // Add base tags
    if (options.tags) {
      // Handle special tags for Yande.re
      let processedTags = options.tags
      
      // Convert E621-style order tags to Yande.re format
      if (processedTags.includes('order:score')) {
        processedTags = processedTags.replace('order:score', 'order:score')
      } else if (processedTags.includes('order:rank')) {
        processedTags = processedTags.replace('order:rank', 'order:popular')
      } else if (processedTags.includes('order:id_desc')) {
        processedTags = processedTags.replace('order:id_desc', 'order:id_desc')
      }
      
      tagParts.push(processedTags)
    }

    // Add sort parameter for Yande.re
    if (options.sort && !options.tags?.includes('order:')) {
      if (options.sort === 'score') {
        tagParts.push('order:score')
      } else if (options.sort === 'random') {
        tagParts.push('order:random')
      } else if (options.sort === 'recent') {
        tagParts.push('order:id_desc')
      }
    }

    // Add rating filter for Yande.re
    if (options.rating) {
      if (options.rating === 'safe') {
        tagParts.push('rating:safe')
      } else if (options.rating === 'mature') {
        tagParts.push('rating:questionable')
      } else if (options.rating === 'explicit') {
        tagParts.push('rating:explicit')
      }
    }

    // Add combined tags to params
    if (tagParts.length > 0) {
      params.append('tags', tagParts.join(' '))
    }

    const url = `${config.baseUrl}${config.endpoints.posts}?${params.toString()}`
    
    console.log(`Fetching from Yande.re: ${url}`)

    try {
      const response = await axios.get(url, {
        headers: config.headers,
        timeout: 15000
      })

      console.log(`Yande.re response status: ${response.status}`)

      if (Array.isArray(response.data)) {
        const validPosts = response.data.filter((post: any) => 
          post.preview_url && post.file_url
        ).map((post: any) => ({
          id: post.id,
          preview_url: post.preview_url,
          sample_url: post.sample_url || post.jpeg_url || post.file_url,
          file_url: post.file_url,
          score: post.score || 0,
          rating: this.mapYandereRating(post.rating || 's'),
          tags: typeof post.tags === 'string' ? post.tags.split(' ') : [],
          width: post.width || 800,
          height: post.height || 600
        }))
        
        console.log(`Found ${validPosts.length} valid posts from Yande.re`)
        return validPosts
      }

      return []
    } catch (error: any) {
      console.error('Error fetching Yande.re posts:', error.message)
      return []
    }
  }

  private mapYandereRating(rating: string): string {
    switch (rating.toLowerCase()) {
      case 's':
      case 'safe':
        return 'safe'
      case 'q':
      case 'questionable':
        return 'questionable'
      case 'e':
      case 'explicit':
        return 'explicit'
      default:
        return 'safe'
    }
  }

  public async getPopularTags(source: string): Promise<Array<{name: string, count: number}>> {
    const cacheKey = `popular-tags:${source}`
    const cached = this.cache.get<Array<{name: string, count: number}>>(cacheKey)
    if (cached) return cached

    // For now, return sample popular tags
    const popularTags = [
      { name: 'pokemon', count: 125000 },
      { name: 'anime', count: 200000 },
      { name: 'genshin_impact', count: 85000 },
      { name: 'overwatch', count: 75000 },
      { name: 'naruto', count: 65000 },
      { name: 'one_piece', count: 45000 }
    ]

    this.cache.set(cacheKey, popularTags, 3600) // Cache for 1 hour
    return popularTags
  }
}

export const realApiService = new RealApiService()