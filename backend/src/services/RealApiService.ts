import axios from 'axios'
import NodeCache from 'node-cache'
import * as cheerio from 'cheerio'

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

  private configs: Record<string, ApiConfig> = {
    'danbooru': {
      baseUrl: 'https://danbooru.donmai.us',
      endpoints: {
        posts: '/posts.json'
      },
      rateLimitDelay: 1000,
      headers: {
        'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)'
      }
    },
    'gelbooru': {
      baseUrl: 'https://gelbooru.com',
      endpoints: {
        posts: '/index.php?page=dapi&s=post&q=index&json=1'
      },
      rateLimitDelay: 2000,
      headers: {
        'User-Agent': 'Rule34App/1.0 (test@example.com)'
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
    'xbooru': {
      baseUrl: 'https://xbooru.com',
      endpoints: {
        posts: '/index.php?page=dapi&s=post&q=index&json=1'
      },
      rateLimitDelay: 2000,
      headers: {
        'User-Agent': 'Rule34App/1.0'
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
    'rule34-paheal': {
      baseUrl: 'https://rule34.paheal.net',
      endpoints: {
        posts: '/post/list'
      },
      rateLimitDelay: 3000,
      headers: {
        'User-Agent': 'Rule34App/1.0'
      }
    },
    'rule34': {
      baseUrl: 'https://api.rule34.xxx',
      endpoints: {
        posts: '/index.php?page=dapi&s=post&q=index&json=1'
      },
      rateLimitDelay: 2000,
      headers: {
        'User-Agent': 'Rule34App/1.0'
      }
    }
  }

  constructor() {
    this.cache = new NodeCache({ stdTTL: 3600, checkperiod: 300 }) // 1 hour cache
    this.lastRequestTime = new Map()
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
    const cached = this.cache.get<BooruPost[]>(cacheKey)
    if (cached) {
      console.log(`Cache hit for ${cacheKey}`)
      return cached
    }

    const config = this.configs[source]
    if (!config) {
      throw new Error(`Unsupported source: ${source}`)
    }

    try {
      await this.rateLimit(source)
      
      let posts: BooruPost[] = []
      
      console.log(`Fetching real data from ${source} API for category: ${options.category}`)
      
      if (source === 'danbooru') {
        posts = await this.fetchDanbooruPosts(config, options)
      } else if (source === 'gelbooru') {
        posts = await this.fetchGelbooruPosts(config, options)
      } else if (source === 'e6ai') {
        posts = await this.fetchE6aiPosts(config, options)
      } else if (source === 'xbooru') {
        posts = await this.fetchXbooruPosts(config, options)
      } else if (source === 'e621') {
        posts = await this.fetchE621Posts(config, options)
      } else if (source === 'e926') {
        posts = await this.fetchE621Posts(config, options)
      } else if (source === 'rule34-paheal') {
        posts = await this.fetchPahealPosts(config, options)
      } else if (source === 'rule34') {
        posts = await this.fetchRule34XxxPosts(config, options)
      }

      // Cache the results
      this.cache.set(cacheKey, posts)
      console.log(`Fetched ${posts.length} real posts from ${source}`)
      
      return posts
    } catch (error) {
      console.warn(`Failed to fetch from ${source}:`, error)
      // Return empty array instead of fake data
      return []
    }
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

    // Add sort parameter as Danbooru order tag
    if (options.sort) {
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
        const validPosts = response.data.filter((post: any) => 
          (post.file_url || post.large_file_url) && post.preview_file_url
        ).map((post: any) => {
          const allTags = (post.tag_string || '').split(' ').filter(Boolean)
          return {
            id: post.id,
            preview_url: post.preview_file_url,
            sample_url: post.large_file_url || post.file_url,
            file_url: post.file_url || post.large_file_url,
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

  private async fetchGelbooruPosts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    const params = new URLSearchParams({
      limit: (options.limit || 20).toString(),
      pid: ((options.page || 1) - 1).toString()
    })

    // Build tags array for Gelbooru
    const tagParts: string[] = []
    
    // Add base tags
    if (options.tags) {
      tagParts.push(options.tags)
    }

    // Add sort parameter for Gelbooru
    if (options.sort) {
      if (options.sort === 'score') {
        tagParts.push('sort:score')
      } else if (options.sort === 'random') {
        tagParts.push('sort:random')
      } else if (options.sort === 'recent') {
        tagParts.push('sort:id:desc')
      }
    }

    // Add rating filter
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

    // Map category to appropriate tags for Gelbooru (legacy support)
    if (options.category) {
      const categoryTagMap: Record<string, string> = {
        'Top posts': 'sort:score',
        'Trending posts': 'sort:score',
        'Animated (video)': 'animated',
        'Overwatch': 'overwatch',
        'Genshin Impact': 'genshin_impact'
      }
      const tags = categoryTagMap[options.category] || options.category.toLowerCase().replace(/\s+/g, '_')
      if (tags) {
        tagParts.push(tags)
      }
    }

    // Add combined tags to params
    if (tagParts.length > 0) {
      params.append('tags', tagParts.join(' ').replace(/\s+/g, '+'))
    }

    // Try without authentication first (for public access)
    let url = `${config.baseUrl}${config.endpoints.posts}&${params.toString()}`
    
    console.log(`Fetching from Gelbooru (public): ${url}`)
    
    try {
      const response = await axios.get(url, {
        headers: config.headers,
        timeout: 15000
      })

      console.log(`Gelbooru response status: ${response.status}`)

      // Handle both array response and object with post array
      let posts = response.data
      if (response.data && response.data.post) {
        posts = response.data.post
      }

      if (Array.isArray(posts)) {
        const validPosts = posts.filter((post: any) => 
          post.preview_url && post.file_url
        ).map((post: any) => ({
          id: post.id,
          preview_url: post.preview_url,
          sample_url: post.sample_url || post.file_url,
          file_url: post.file_url,
          score: post.score || 0,
          rating: post.rating || 'safe',
          tags: typeof post.tags === 'string' ? post.tags.split(' ') : (post.tags || []),
          width: post.width || 800,
          height: post.height || 600
        }))
        
        console.log(`Found ${validPosts.length} valid posts from Gelbooru`)
        return validPosts
      }

      return []
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.warn('Gelbooru requires API authentication. Public access denied.')
        // Could implement API key auth here if needed in future
        return []
      }
      throw error
    }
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

  private async fetchXbooruPosts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    const params = new URLSearchParams({
      limit: (options.limit || 20).toString(),
      pid: ((options.page || 1) - 1).toString()
    })

    // Build tags array for Xbooru
    const tagParts: string[] = []
    
    // Add base tags
    if (options.tags) {
      tagParts.push(options.tags)
    }

    // Add sort parameter for Xbooru (uses Gelbooru-like format)
    if (options.sort) {
      if (options.sort === 'score') {
        tagParts.push('sort:score')
      } else if (options.sort === 'random') {
        tagParts.push('sort:random')
      } else if (options.sort === 'recent') {
        tagParts.push('sort:id:desc')
      }
    }

    // Add rating filter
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

    // Map category to appropriate tags for Xbooru (legacy support)
    if (options.category) {
      const categoryTagMap: Record<string, string> = {
        'Top posts': 'sort:score',
        'Trending posts': 'sort:score',
        'Animated (video)': 'animated',
        'Overwatch': 'overwatch',
        'Genshin Impact': 'genshin_impact'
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

    const url = `${config.baseUrl}${config.endpoints.posts}&${params.toString()}`
    
    console.log(`Fetching from Xbooru: ${url}`)
    
    const response = await axios.get(url, {
      headers: config.headers,
      timeout: 15000
    })

    console.log(`Xbooru response status: ${response.status}`)

    if (Array.isArray(response.data)) {
      const validPosts = response.data.filter((post: any) => 
        post.preview_url && post.file_url
      ).map((post: any) => ({
        id: post.id,
        preview_url: post.preview_url,
        sample_url: post.sample_url || post.file_url,
        file_url: post.file_url,
        score: post.score || 0,
        rating: post.rating || 'safe',
        tags: typeof post.tags === 'string' ? post.tags.split(' ') : (post.tags || []),
        width: post.width || 800,
        height: post.height || 600
      }))
      
      console.log(`Found ${validPosts.length} valid posts from Xbooru`)
      return validPosts
    }

    return []
  }

  private async fetchPahealPosts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    // Build tag string for Paheal (different API format)
    let tag = ''
    
    // Note: Paheal has limited sort/filter options compared to other APIs
    // It primarily supports basic tag searching
    
    if (options.tags) {
      tag = options.tags
    } else if (options.category) {
      const categoryTagMap: Record<string, string> = {
        'Top posts': '*',  // All posts
        'Trending posts': '*',  // All posts
        'Animated (video)': 'animated',
        'Overwatch': 'overwatch',
        'Genshin Impact': 'genshin_impact'
      }
      tag = categoryTagMap[options.category] || options.category.toLowerCase().replace(/\s+/g, '_')
    } else {
      tag = '*'  // All posts by default
    }

    // Paheal doesn't support complex sort/rating filters in URL params like other boorus
    // It uses a simpler /tag/page URL structure
    const page = options.page || 1
    const url = `${config.baseUrl}${config.endpoints.posts}/${encodeURIComponent(tag)}/${page}`
    
    console.log(`Fetching from Paheal HTML: ${url}`)
    
    try {
      const response = await axios.get(url, {
        headers: config.headers,
        timeout: 15000
      })

      console.log(`Paheal response status: ${response.status}`)

      const $ = cheerio.load(response.data)
      const posts: BooruPost[] = []

      // Parse HTML to extract post information
      $('.shm-thumb').each((index, element) => {
        try {
          const $element = $(element)
          const $link = $element.find('a')
          const $img = $element.find('img')
          
          if ($link.length && $img.length) {
            const postUrl = $link.attr('href')
            const thumbnailUrl = $img.attr('src')
            const title = $img.attr('title') || ''
            
            // Extract post ID from URL
            const postIdMatch = postUrl?.match(/\/post\/view\/(\d+)/)
            const postId = postIdMatch ? postIdMatch[1] : Math.random().toString()
            
            // Convert thumbnail URL to full image URL
            let fullImageUrl = thumbnailUrl
            if (thumbnailUrl && thumbnailUrl.includes('_thumbs/')) {
              fullImageUrl = thumbnailUrl.replace('_thumbs/', '/').replace(/\/thumb_[^\/]*\./, '/.')
            }
            
            if (thumbnailUrl && fullImageUrl) {
              posts.push({
                id: postId,
                preview_url: thumbnailUrl.startsWith('http') ? thumbnailUrl : `https://rule34.paheal.net${thumbnailUrl}`,
                sample_url: fullImageUrl.startsWith('http') ? fullImageUrl : `https://rule34.paheal.net${fullImageUrl}`,
                file_url: fullImageUrl.startsWith('http') ? fullImageUrl : `https://rule34.paheal.net${fullImageUrl}`,
                score: 0, // Paheal doesn't show scores on listing page
                rating: 'explicit', // Most paheal content is explicit
                tags: title.toLowerCase().split(' ').slice(0, 5), // Extract tags from title
                width: 800,
                height: 600
              })
            }
          }
        } catch (err) {
          console.warn('Error parsing Paheal post:', err)
        }
      })
      
      console.log(`Found ${posts.length} valid posts from Paheal HTML parsing`)
      return posts.slice(0, options.limit || 20)
      
    } catch (error) {
      console.error('Error fetching Paheal HTML:', error)
      return []
    }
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

  private async fetchRule34XxxPosts(config: ApiConfig, options: any): Promise<BooruPost[]> {
    const params = new URLSearchParams({
      limit: (options.limit || 20).toString(),
      pid: ((options.page || 1) - 1).toString()
    })

    // Build tags array for Rule34.xxx
    const tagParts: string[] = []
    
    // Add base tags
    if (options.tags) {
      tagParts.push(options.tags)
    }

    // Add sort parameter for Rule34.xxx (uses similar format to Gelbooru)
    if (options.sort) {
      if (options.sort === 'score') {
        tagParts.push('sort:score')
      } else if (options.sort === 'random') {
        tagParts.push('sort:random')
      } else if (options.sort === 'recent') {
        tagParts.push('sort:date')
      }
    }

    // Add rating filter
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

    // Map category to appropriate tags for Rule34.xxx (legacy support)
    if (options.category) {
      const categoryTagMap: Record<string, string> = {
        'Top posts': 'sort:score',
        'Trending posts': 'sort:score',
        'Animated (video)': 'animated',
        'Overwatch': 'overwatch',
        'Genshin Impact': 'genshin_impact',
        'Pokemon': 'pokemon',
        'Naruto': 'naruto',
        'Gay': 'yaoi',
        'Lesbian': 'yuri'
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

    const url = `${config.baseUrl}${config.endpoints.posts}&${params.toString()}`
    
    console.log(`Fetching from Rule34.xxx: ${url}`)

    try {
      const response = await axios.get(url, {
        headers: config.headers,
        timeout: 15000
      })

      console.log(`Rule34.xxx response status: ${response.status}`)

      // Check if response is an error message about authentication
      if (typeof response.data === 'string' && response.data.includes('Missing authentication')) {
        console.warn('Rule34.xxx requires authentication. API access may be restricted.')
        return []
      }

      // Handle both array response and object with post array
      let posts = response.data
      if (response.data && response.data.post) {
        posts = response.data.post
      }

      if (Array.isArray(posts)) {
        const validPosts = posts.filter((post: any) => 
          post.preview_url && post.file_url
        ).map((post: any) => ({
          id: post.id,
          preview_url: post.preview_url,
          sample_url: post.sample_url || post.file_url,
          file_url: post.file_url,
          score: parseInt(post.score || '0'),
          rating: this.mapRating(post.rating || 'explicit'),
          tags: typeof post.tags === 'string' ? post.tags.split(' ') : (post.tags || []),
          width: parseInt(post.width || '800'),
          height: parseInt(post.height || '600')
        }))
        
        console.log(`Found ${validPosts.length} valid posts from Rule34.xxx`)
        return validPosts
      }

      return []
    } catch (error: any) {
      if (error.response?.status === 403) {
        console.warn('Rule34.xxx access forbidden. May need different approach or authentication.')
      } else if (error.response?.status === 401) {
        console.warn('Rule34.xxx requires authentication for API access.')
      }
      console.error('Error fetching Rule34.xxx posts:', error.message)
      return []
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