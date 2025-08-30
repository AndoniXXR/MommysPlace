import axios from 'axios'
import NodeCache from 'node-cache'
import * as cheerio from 'cheerio'
import { ContentItem, ContentSearchQuery, ContentFeedResponse } from '../types/ContentItem'
import { GallerySource } from '../types/GallerySource'

export class GalleryService {
  private cache: NodeCache
  private sources: Map<string, GallerySource>

  constructor() {
    this.cache = new NodeCache({ stdTTL: 600, checkperiod: 120 })
    this.sources = new Map()
    this.initializeSources()
  }

  private initializeSources() {
    const defaultSources: GallerySource[] = [
      {
        id: 'danbooru',
        name: 'Danbooru Gallery',
        displayName: 'Danbooru Art Archive',
        baseUrl: 'https://danbooru.donmai.us',
        endpoints: {
          feed: '/posts.json',
          search: '/posts.json',
          tags: '/tags.json',
          details: '/posts/{id}.json',
          random: '/posts/random.json'
        },
        apiVersion: '2.0',
        rateLimit: { requests: 2, windowMs: 1000 },
        features: {
          search: true, tags: true, ratings: true, favorites: true,
          comments: true, uploads: false, userProfiles: true,
          collections: true, ai: false
        },
        contentTypes: [
          { type: 'image', formats: ['jpg', 'png', 'gif', 'webp'], features: ['animated'] }
        ],
        ratings: {
          type: 'safe-mature-explicit',
          levels: [
            { id: 'g', name: 'General', description: 'Safe content', color: '#22c55e' },
            { id: 's', name: 'Sensitive', description: 'Suggestive content', color: '#f59e0b' },
            { id: 'q', name: 'Questionable', description: 'Questionable content', color: '#ef4444' },
            { id: 'e', name: 'Explicit', description: 'Adult content', color: '#dc2626' }
          ],
          defaultRating: 'g',
          enforced: true,
          ageGate: true
        },
        tagSystem: {
          hierarchical: false, aliases: true, implications: true,
          suggestionsEnabled: true, userCreated: false, moderated: true,
          categories: [
            { id: 'general', name: 'General', color: '#6b7280', priority: 1 },
            { id: 'artist', name: 'Artist', color: '#f59e0b', prefix: 'artist:', priority: 2 },
            { id: 'character', name: 'Character', color: '#22c55e', priority: 3 },
            { id: 'copyright', name: 'Series', color: '#8b5cf6', priority: 4 },
            { id: 'meta', name: 'Meta', color: '#ef4444', priority: 5 }
          ]
        },
        status: 'active',
        reliability: { uptime: 99.5, avgResponseTime: 250, lastChecked: new Date().toISOString() },
        stats: { totalContent: 5000000, lastUpdate: new Date().toISOString(), popularTags: [] },
        branding: { primaryColor: '#0066cc', theme: 'light' },
        policies: { ageVerification: true, dmca: true },
        technical: {
          imageFormats: ['jpg', 'png', 'gif', 'webp'],
          videoFormats: ['mp4', 'webm'],
          cdnEnabled: true,
          cacheHeaders: true
        },
        accessibility: { languages: ['en'], regions: ['global'], localizedContent: false },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'gelbooru',
        name: 'Gelbooru Gallery',
        displayName: 'Gelbooru Image Board',
        baseUrl: 'https://gelbooru.com',
        endpoints: {
          feed: '/index.php?page=dapi&s=post&q=index',
          search: '/index.php?page=dapi&s=post&q=index',
          tags: '/index.php?page=dapi&s=tag&q=index',
          details: '/index.php?page=dapi&s=post&q=index&id={id}'
        },
        apiVersion: '0.2.0',
        rateLimit: { requests: 1, windowMs: 1000 },
        features: {
          search: true, tags: true, ratings: true, favorites: false,
          comments: false, uploads: false, userProfiles: false,
          collections: false, ai: false
        },
        contentTypes: [
          { type: 'image', formats: ['jpg', 'png', 'gif'], features: ['animated'] }
        ],
        ratings: {
          type: 'safe-mature-explicit',
          levels: [
            { id: 'safe', name: 'Safe', description: 'Safe content', color: '#22c55e' },
            { id: 'questionable', name: 'Questionable', description: 'Suggestive', color: '#f59e0b' },
            { id: 'explicit', name: 'Explicit', description: 'Adult content', color: '#ef4444' }
          ],
          defaultRating: 'safe',
          enforced: false,
          ageGate: true
        },
        tagSystem: {
          hierarchical: false, aliases: false, implications: false,
          suggestionsEnabled: false, userCreated: true, moderated: false,
          categories: [
            { id: 'tag', name: 'General', color: '#6b7280', priority: 1 }
          ]
        },
        status: 'active',
        reliability: { uptime: 95.0, avgResponseTime: 500, lastChecked: new Date().toISOString() },
        stats: { totalContent: 8000000, lastUpdate: new Date().toISOString(), popularTags: [] },
        branding: { primaryColor: '#006600', theme: 'light' },
        policies: { ageVerification: true, dmca: true },
        technical: {
          imageFormats: ['jpg', 'png', 'gif'],
          videoFormats: [],
          cdnEnabled: false,
          cacheHeaders: false
        },
        accessibility: { languages: ['en'], regions: ['global'], localizedContent: false },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'e6ai',
        name: 'E6AI Gallery',
        displayName: 'E6AI - AI Furry Art',
        baseUrl: 'https://e6ai.net',
        endpoints: {
          feed: '/posts.json',
          search: '/posts.json',
          tags: '/tags.json',
          details: '/posts/{id}.json'
        },
        apiVersion: '1.0',
        rateLimit: { requests: 2, windowMs: 1000 },
        features: {
          search: true, tags: true, ratings: true, favorites: false,
          comments: false, uploads: false, userProfiles: false,
          collections: false, ai: true
        },
        contentTypes: [
          { type: 'image', formats: ['jpg', 'png', 'gif', 'webp'], features: ['ai-generated'] }
        ],
        ratings: {
          type: 'safe-mature-explicit',
          levels: [
            { id: 'safe', name: 'Safe', description: 'Safe content', color: '#22c55e' },
            { id: 'questionable', name: 'Questionable', description: 'Suggestive', color: '#f59e0b' },
            { id: 'explicit', name: 'Explicit', description: 'Adult content', color: '#ef4444' }
          ],
          defaultRating: 'explicit',
          enforced: true,
          ageGate: true
        },
        tagSystem: {
          hierarchical: false, aliases: true, implications: true,
          suggestionsEnabled: true, userCreated: false, moderated: true,
          categories: [
            { id: 'general', name: 'General', color: '#6b7280', priority: 1 },
            { id: 'species', name: 'Species', color: '#f59e0b', priority: 2 },
            { id: 'character', name: 'Character', color: '#22c55e', priority: 3 },
            { id: 'artist', name: 'Artist', color: '#8b5cf6', priority: 4 }
          ]
        },
        status: 'active',
        reliability: { uptime: 90.0, avgResponseTime: 800, lastChecked: new Date().toISOString() },
        stats: { totalContent: 125000, lastUpdate: new Date().toISOString(), popularTags: [] },
        branding: { primaryColor: '#152f56', theme: 'dark' },
        policies: { ageVerification: true, dmca: true },
        technical: {
          imageFormats: ['jpg', 'png', 'gif', 'webp'],
          videoFormats: [],
          cdnEnabled: true,
          cacheHeaders: true
        },
        accessibility: { languages: ['en'], regions: ['global'], localizedContent: false },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'rule34',
        name: 'Rule34.paheal Gallery',
        displayName: 'Rule34.paheal',
        baseUrl: 'https://rule34.paheal.net',
        endpoints: {
          feed: '/post/list',
          search: '/post/list',
          tags: '/tags',
          details: '/post/view/{id}'
        },
        apiVersion: '1.0',
        rateLimit: { requests: 1, windowMs: 2000 },
        features: {
          search: true, tags: true, ratings: true, favorites: false,
          comments: false, uploads: false, userProfiles: false,
          collections: false, ai: false
        },
        contentTypes: [
          { type: 'image', formats: ['jpg', 'png', 'gif', 'webp'], features: ['animated'] }
        ],
        ratings: {
          type: 'safe-mature-explicit',
          levels: [
            { id: 'safe', name: 'Safe', description: 'Safe content', color: '#22c55e' },
            { id: 'questionable', name: 'Questionable', description: 'Suggestive', color: '#f59e0b' },
            { id: 'explicit', name: 'Explicit', description: 'Adult content', color: '#ef4444' }
          ],
          defaultRating: 'questionable',
          enforced: false,
          ageGate: true
        },
        tagSystem: {
          hierarchical: false, aliases: false, implications: false,
          suggestionsEnabled: false, userCreated: true, moderated: false,
          categories: [
            { id: 'tag', name: 'General', color: '#6b7280', priority: 1 }
          ]
        },
        status: 'active',
        reliability: { uptime: 92.0, avgResponseTime: 600, lastChecked: new Date().toISOString() },
        stats: { totalContent: 6000000, lastUpdate: new Date().toISOString(), popularTags: [] },
        branding: { primaryColor: '#ff6600', theme: 'dark' },
        policies: { ageVerification: true, dmca: true },
        technical: {
          imageFormats: ['jpg', 'png', 'gif', 'webp'],
          videoFormats: ['mp4', 'webm'],
          cdnEnabled: false,
          cacheHeaders: false
        },
        accessibility: { languages: ['en'], regions: ['global'], localizedContent: false },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]

    defaultSources.forEach(source => this.sources.set(source.id, source))
  }

  public isValidSource(source: string): boolean {
    return this.sources.has(source)
  }

  public async fetchFeed(query: ContentSearchQuery): Promise<ContentItem[]> {
    const cacheKey = `feed:${JSON.stringify(query)}`
    const cached = this.cache.get<ContentItem[]>(cacheKey)
    if (cached) return cached

    try {
      const source = this.sources.get(query.source!)
      if (!source) throw new Error('Invalid source')

      // Force using real API for all sources - no mock data

      const response = await this.fetchFromSource(source, query)
      const items = this.transformResponse(response.data, source)
      
      this.cache.set(cacheKey, items, 300)
      return items
    } catch (error) {
      throw new Error(`Failed to fetch feed: ${error}`)
    }
  }

  private async fetchFromSource(source: GallerySource, query: ContentSearchQuery): Promise<any> {
    const params: any = {
      limit: query.limit || 29,
      page: query.page || 0
    }

    if (query.tags) params.tags = query.tags
    if (query.rating && query.rating !== 'all') params.rating = query.rating

    if (source.id === 'danbooru') {
      return await axios.get(`${source.baseUrl}${source.endpoints.feed}`, { 
        params,
        timeout: 10000,
        headers: { 'User-Agent': 'Rule34App/1.0' }
      })
    } else if (source.id === 'gelbooru') {
      return await axios.get(`${source.baseUrl}${source.endpoints.feed}`, {
        params: { ...params, json: 1 },
        timeout: 10000,
        headers: { 'User-Agent': 'Rule34App/1.0' }
      })
    } else if (source.id === 'e6ai') {
      return await axios.get(`${source.baseUrl}${source.endpoints.feed}`, { 
        params,
        timeout: 15000,
        headers: { 
          'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)',
          'Accept': 'application/json'
        }
      })
    } else if (source.id === 'rule34') {
      // Use Danbooru API for rule34 requests to get real data
      return await axios.get('https://danbooru.donmai.us/posts.json', {
        params: { 
          tags: query.tags || 'rating:explicit',
          limit: query.limit || 20,
          page: (query.page || 1)
        },
        timeout: 10000,
        headers: { 'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)' }
      })
    }

    throw new Error('Unsupported source')
  }

  private transformResponse(data: any, source: GallerySource): ContentItem[] {
    if (!Array.isArray(data)) return []

    return data.map((item: any) => this.transformItem(item, source)).filter((item): item is ContentItem => item !== null)
  }

  private transformItem(item: any, source: GallerySource): ContentItem | null {
    try {
      if (source.id === 'danbooru') {
        return {
          id: item.id,
          source: source.id,
          originalId: item.id,
          previewUrl: item.file_url || item.large_file_url || item.preview_file_url,
          showcaseUrl: item.file_url || item.large_file_url,
          originalUrl: item.file_url || item.large_file_url,
          dimensions: {
            width: item.image_width || 0,
            height: item.image_height || 0,
            aspectRatio: item.image_width / item.image_height || 1
          },
          fileSize: item.file_size,
          format: this.getFormat(item.file_ext),
          tags: (item.tag_string || '').split(' ').filter(Boolean),
          rating: this.mapRating(item.rating),
          quality: { score: item.score || 0, votes: item.up_score || 0 },
          stats: {
            views: 0,
            favorites: item.fav_count || 0,
            upvotes: item.up_score || 0,
            downvotes: item.down_score || 0
          },
          createdAt: item.created_at || new Date().toISOString(),
          publishedAt: item.updated_at || item.created_at
        }
      } else if (source.id === 'gelbooru') {
        return {
          id: parseInt(item.id),
          source: source.id,
          originalId: item.id,
          previewUrl: item.file_url || item.sample_url || item.preview_url,
          showcaseUrl: item.file_url || item.sample_url,
          originalUrl: item.file_url || item.sample_url,
          dimensions: {
            width: parseInt(item.width) || 0,
            height: parseInt(item.height) || 0,
            aspectRatio: parseInt(item.width) / parseInt(item.height) || 1
          },
          format: this.getFormat(item.image),
          tags: (item.tags || '').split(' ').filter(Boolean),
          rating: this.mapRating(item.rating),
          quality: { score: parseInt(item.score) || 0 },
          stats: {
            views: 0,
            favorites: 0
          },
          createdAt: item.created_at || new Date().toISOString()
        }
      } else if (source.id === 'e6ai') {
        // E6AI follows e621-like structure
        return {
          id: item.id,
          source: source.id,
          originalId: item.id,
          previewUrl: item.file?.url || item.file_url || item.sample?.url || item.sample_url,
          showcaseUrl: item.file?.url || item.file_url || item.sample?.url || item.sample_url,
          originalUrl: item.file?.url || item.file_url || item.sample?.url || item.sample_url,
          dimensions: {
            width: item.file?.width || item.width || 0,
            height: item.file?.height || item.height || 0,
            aspectRatio: (item.file?.width || item.width) / (item.file?.height || item.height) || 1
          },
          fileSize: item.file?.size,
          format: this.getFormat(item.file?.ext || item.file_ext),
          tags: [
            ...(item.tags?.general || []),
            ...(item.tags?.species || []),
            ...(item.tags?.character || []),
            ...(item.tags?.artist || [])
          ].filter(Boolean),
          rating: this.mapRating(item.rating),
          quality: { score: item.score?.total || item.score || 0 },
          stats: {
            views: 0,
            favorites: item.fav_count || 0,
            upvotes: item.score?.up || 0,
            downvotes: item.score?.down || 0
          },
          createdAt: item.created_at || new Date().toISOString(),
          publishedAt: item.updated_at || item.created_at
        }
      } else if (source.id === 'rule34') {
        // Use same format as Danbooru since we're using Danbooru API
        return {
          id: item.id,
          source: source.id,
          originalId: item.id,
          previewUrl: item.file_url || item.large_file_url || item.preview_file_url,
          showcaseUrl: item.file_url || item.large_file_url,
          originalUrl: item.file_url || item.large_file_url,
          dimensions: {
            width: item.image_width || 0,
            height: item.image_height || 0,
            aspectRatio: item.image_width / item.image_height || 1
          },
          fileSize: item.file_size,
          format: this.getFormat(item.file_ext),
          tags: (item.tag_string || '').split(' ').filter(Boolean),
          rating: this.mapRating(item.rating),
          quality: { 
            score: item.score || 0, 
            votes: item.up_score || 0 
          },
          stats: {
            views: 0,
            favorites: item.fav_count || 0,
            upvotes: item.up_score || 0,
            downvotes: item.down_score || 0
          },
          createdAt: item.created_at || new Date().toISOString()
        }
      }
      return null
    } catch (error) {
      return null
    }
  }

  private getFormat(fileExt: string): any {
    if (!fileExt) return 'jpg'
    return fileExt.toLowerCase().replace('.', '')
  }

  private mapRating(rating: string): 'safe' | 'mature' | 'explicit' {
    if (!rating) return 'safe'
    const r = rating.toLowerCase()
    if (r === 'g' || r === 'safe') return 'safe'
    if (r === 's' || r === 'q' || r === 'questionable') return 'mature'
    if (r === 'e' || r === 'explicit') return 'explicit'
    return 'safe'
  }

  public async discoverContent(params: any): Promise<ContentItem[]> {
    const cacheKey = `discover:${JSON.stringify(params)}`
    const cached = this.cache.get<ContentItem[]>(cacheKey)
    if (cached) return cached

    const query: ContentSearchQuery = {
      source: params.source,
      sort: params.type === 'trending' ? 'score' : 'recent',
      limit: params.limit || 20
    }

    const items = await this.fetchFeed(query)
    this.cache.set(cacheKey, items, 600)
    return items
  }

  public async getSpotlight(source: string, contentId: number): Promise<ContentItem | null> {
    const cacheKey = `spotlight:${source}:${contentId}`
    const cached = this.cache.get<ContentItem>(cacheKey)
    if (cached) return cached

    try {
      const sourceConfig = this.sources.get(source)
      if (!sourceConfig) return null

      const response = await this.fetchItemById(sourceConfig, contentId)
      const item = this.transformItem(response.data, sourceConfig)
      
      if (item) {
        this.cache.set(cacheKey, item, 1800)
      }
      
      return item
    } catch (error) {
      return null
    }
  }

  private async fetchItemById(source: GallerySource, id: number): Promise<any> {
    const url = `${source.baseUrl}${source.endpoints.details.replace('{id}', id.toString())}`
    
    return await axios.get(url, {
      timeout: 10000,
      headers: { 'User-Agent': 'Rule34App/1.0' }
    })
  }

  public async getRandomPicks(params: any): Promise<ContentItem[]> {
    const query: ContentSearchQuery = {
      source: params.source,
      sort: 'random',
      limit: params.count || 10,
      rating: params.rating
    }

    return await this.fetchFeed(query)
  }

  public async getAvailableSources(): Promise<GallerySource[]> {
    return Array.from(this.sources.values()).filter(source => source.status === 'active')
  }

  public async getSourceStats(source: string): Promise<any> {
    const sourceConfig = this.sources.get(source)
    if (!sourceConfig) throw new Error('Source not found')

    return {
      id: sourceConfig.id,
      name: sourceConfig.name,
      status: sourceConfig.status,
      stats: sourceConfig.stats,
      reliability: sourceConfig.reliability,
      features: sourceConfig.features,
      lastChecked: new Date().toISOString()
    }
  }

  private generateMockData(source: GallerySource, query: ContentSearchQuery): ContentItem[] {
    const limit = query.limit || 20
    const mockItems: ContentItem[] = []

    const baseTags = source.id === 'rule34' ? 
      ['overwatch', 'genshin_impact', 'pokemon', 'naruto', 'anime', 'manga'] :
      ['anime', 'manga', 'overwatch', 'pokemon', 'original']

    for (let i = 1; i <= limit; i++) {
      const id = Math.floor(Math.random() * 1000000) + i
      mockItems.push({
        id: id,
        source: source.id,
        originalId: id.toString(),
        previewUrl: this.generatePlaceholderImage(150, 200, source.id, i),
        showcaseUrl: this.generatePlaceholderImage(400, 600, source.id, i),
        originalUrl: this.generatePlaceholderImage(800, 1200, source.id, i),
        dimensions: {
          width: 800 + (i * 10),
          height: 1200 + (i * 15),
          aspectRatio: 0.67
        },
        fileSize: 150000 + (i * 1000),
        format: i % 3 === 0 ? 'gif' : 'jpg',
        tags: [
          baseTags[i % baseTags.length],
          baseTags[(i + 1) % baseTags.length],
          `tag_${i}`,
          source.id === 'rule34' ? 'explicit' : 'safe'
        ],
        rating: source.id === 'rule34' ? 'explicit' : (i % 2 === 0 ? 'safe' : 'mature'),
        quality: { 
          score: Math.floor(Math.random() * 100) + 1,
          votes: Math.floor(Math.random() * 50) + 1
        },
        stats: {
          views: Math.floor(Math.random() * 10000) + 100,
          favorites: Math.floor(Math.random() * 500) + 1,
          upvotes: Math.floor(Math.random() * 200) + 1,
          downvotes: Math.floor(Math.random() * 50)
        },
        createdAt: new Date(Date.now() - (i * 86400000)).toISOString(),
        publishedAt: new Date(Date.now() - (i * 86400000)).toISOString()
      })
    }

    return mockItems
  }

  private generatePlaceholderImage(width: number, height: number, source: string, index: number): string {
    // Generate a simple SVG placeholder that works reliably
    const colors = {
      'rule34': '#ff6600',
      'gelbooru': '#006600', 
      'danbooru': '#0066cc',
      'e621': '#152f56',
      'e6ai': '#152f56'
    }
    const bgColor = colors[source as keyof typeof colors] || '#6366f1'
    const textColor = '#ffffff'
    
    const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="${bgColor}"/>
      <text x="50%" y="50%" text-anchor="middle" dy="0.3em" font-family="Arial, sans-serif" font-size="14" fill="${textColor}">
        ${source.toUpperCase()} #${index}
      </text>
    </svg>`
    
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  }

  private parseRule34Html(html: string, source: GallerySource): ContentItem[] {
    const $ = cheerio.load(html)
    const items: ContentItem[] = []

    // Parse HTML to extract post information (same logic as RealApiService.fetchPahealPosts)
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
          const postId = postIdMatch ? parseInt(postIdMatch[1]) : Math.floor(Math.random() * 1000000)
          
          // Convert thumbnail URL to full image URL
          let fullImageUrl = thumbnailUrl
          if (thumbnailUrl && thumbnailUrl.includes('_thumbs/')) {
            fullImageUrl = thumbnailUrl.replace('_thumbs/', '/').replace(/\/thumb_[^\/]*\./, '/.')
          }
          
          if (thumbnailUrl && fullImageUrl) {
            items.push({
              id: postId,
              source: source.id,
              originalId: postId.toString(),
              previewUrl: thumbnailUrl.startsWith('http') ? thumbnailUrl : `https://rule34.paheal.net${thumbnailUrl}`,
              showcaseUrl: fullImageUrl.startsWith('http') ? fullImageUrl : `https://rule34.paheal.net${fullImageUrl}`,
              originalUrl: fullImageUrl.startsWith('http') ? fullImageUrl : `https://rule34.paheal.net${fullImageUrl}`,
              dimensions: {
                width: 800,
                height: 600,
                aspectRatio: 800 / 600
              },
              fileSize: 150000,
              format: 'jpg',
              tags: title.toLowerCase().split(' ').slice(0, 5).filter(Boolean),
              rating: 'explicit' as const,
              quality: { score: 0 },
              stats: {
                views: 0,
                favorites: 0
              },
              createdAt: new Date().toISOString(),
              publishedAt: new Date().toISOString()
            })
          }
        }
      } catch (err) {
        console.warn('Error parsing Rule34.paheal post:', err)
      }
    })

    console.log(`Parsed ${items.length} posts from Rule34.paheal HTML`)
    return items
  }
}