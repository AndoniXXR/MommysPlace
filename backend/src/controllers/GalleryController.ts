// GalleryController - Rule-34 App Backend
// Creative naming: Handles art gallery sources instead of "booru" sites

import { Request, Response } from 'express'
import { GalleryService } from '../services/GalleryService'
import { realApiService } from '../services/RealApiService'
import { ApiResponse } from '../types/ApiResponse'
import { ContentItem } from '../types/ContentItem'
import { TagSuggestion } from '../types/TagSuggestion' 
import { GallerySource } from '../types/GallerySource'

export class GalleryController {
  private galleryService: GalleryService

  constructor() {
    this.galleryService = new GalleryService()
  }

  /**
   * Get content feed from gallery source
   * Creative naming: "feed" instead of "posts"
   */
  public getFeed = async (req: Request, res: Response): Promise<void> => {
    try {
      const source = req.params.source as string
      const {
        endpoint = source,
        limit = 20,
        page = 1,
        tags = '',
        category,
        sort = 'score',
        rating,
        quality
      } = req.query

      console.log(`Fetching feed for ${source} with category: ${category}`);

      // Skip RealApiService for rule34 since we handle it in GalleryService
      if (source !== 'rule34') {
        try {
          const posts = await realApiService.fetchPosts(source, {
            tags: tags as string,
            limit: parseInt(limit as string),
            page: parseInt(page as string),
            category: category as string,
            sort: sort as string,
            rating: rating as string,
            quality: quality as string
          })

        const transformedPosts = posts.map(post => ({
          id: post.id?.toString() || 'unknown',
          title: `Post ${post.id}`,
          preview_url: post.preview_url,
          sample_url: post.sample_url,
          file_url: post.file_url,
          score: post.score,
          rating: post.rating,
          tags: Array.isArray(post.tags) ? post.tags : (post.tags ? post.tags.split(' ') : []),
          tag_categories: post.tag_categories, // Include tag categories from RealApiService
          source,
          width: post.width,
          height: post.height
        }))

        console.log(`Successfully fetched ${transformedPosts.length} posts from real API`);

        // Always return real API data - no fallback
        res.json({
          success: true,
          data: transformedPosts,
          meta: {
            source,
            total_items: transformedPosts.length,
            current_page: parseInt(page as string),
            items_per_page: parseInt(limit as string),
            category: category || null,
            tags: tags || null,
            data_source: 'real_api',
            fetched_at: new Date().toISOString()
          }
        })
          return
        } catch (apiError) {
          console.warn(`Real API failed for ${source}, falling back to mock data:`, apiError)
        }
      }

      // Fallback to original service if real API fails
      if (!this.galleryService.isValidSource(source)) {
        res.status(400).json({
          success: false,
          error: `[GALLERY] Source "${source}" is not recognized. Check available sources.`
        } as ApiResponse<null>)
        return
      }

      const contentItems = await this.galleryService.fetchFeed({
        source,
        endpoint: endpoint as string,
        limit: parseInt(limit as string),
        page: parseInt(page as string),
        tags: tags as string,
        sort: sort as 'score' | 'recent' | 'random' | 'trending' | 'popular',
        rating: rating as 'safe' | 'mature' | 'explicit' | undefined,
        quality: quality as string | undefined
      })

      // Transform ContentItem to frontend format
      const transformedItems = contentItems.map(item => ({
        id: item.id?.toString() || 'unknown',
        title: `Post ${item.id}`,
        preview_url: item.previewUrl,
        sample_url: item.showcaseUrl,
        file_url: item.originalUrl,
        score: item.quality?.score || 0,
        rating: item.rating,
        tags: item.tags,
        tag_categories: undefined, // Fallback service doesn't provide categorized tags
        source: item.source,
        width: item.dimensions?.width || 0,
        height: item.dimensions?.height || 0
      }))

      res.json({
        success: true,
        data: transformedItems,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: transformedItems.length,
          totalPages: Math.ceil(transformedItems.length / parseInt(limit as string)),
          hasNextPage: transformedItems.length === parseInt(limit as string),
          hasPreviousPage: parseInt(page as string) > 1,
          startIndex: (parseInt(page as string) - 1) * parseInt(limit as string),
          endIndex: Math.min(parseInt(page as string) * parseInt(limit as string), transformedItems.length) - 1,
          firstPage: 1,
          lastPage: Math.ceil(transformedItems.length / parseInt(limit as string))
        },
        meta: {
          source,
          query: tags,
          sort,
          rating: rating || 'all',
          data_source: 'fallback_mock'
        }
      })

    } catch (error) {
      console.error('Error fetching gallery feed:', error)
      
      if (error instanceof Error) {
        if (error.message.includes('404')) {
          res.status(404).json({
            success: false,
            error: '[SEARCH] No content found for your query. Try different tags.'
          } as ApiResponse<null>)
          return
        }
        
        if (error.message.includes('429')) {
          res.status(429).json({
            success: false,
            error: '[LIMIT] Rate limit exceeded. Please slow down your requests.'
          } as ApiResponse<null>)
          return
        }
        
        if (error.message.includes('500')) {
          res.status(500).json({
            success: false,
            error: '[ERROR] Gallery service temporarily unavailable.'
          } as ApiResponse<null>)
          return
        }
      }

      res.status(500).json({
        success: false,
        error: '[ERROR] Gallery service error occurred.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Discover trending or featured content
   * Creative approach to content discovery
   */
  public discoverContent = async (req: Request, res: Response) => {
    try {
      const source = req.params.source as string
      const {
        type = 'trending',
        limit = 20,
        timeframe = 'day'
      } = req.query

      const discoveredContent = await this.galleryService.discoverContent({
        source,
        type: type as 'trending' | 'featured' | 'popular' | 'new',
        limit: parseInt(limit as string),
        timeframe: timeframe as 'hour' | 'day' | 'week' | 'month' | 'year' | 'all'
      })

      res.json({
        success: true,
        data: discoveredContent,
        meta: {
          discovery_type: type,
          source,
          timeframe,
          discovered_at: new Date().toISOString()
        }
      } as ApiResponse<ContentItem[]>)

    } catch (error) {
      console.error('Error discovering content:', error)
      res.status(500).json({
        success: false,
        error: '[DISCOVERY] Content discovery service error. Please try again.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Get spotlight on specific content item
   * Creative naming: "spotlight" instead of "getById"
   */
  public getSpotlight = async (req: Request, res: Response): Promise<void> => {
    try {
      const source = req.params.source as string
      const contentId = parseInt(req.params.id)

      if (!contentId || contentId <= 0) {
        res.status(400).json({
          success: false,
          error: '[GALLERY] Invalid content ID for spotlight feature.'
        } as ApiResponse<null>)
      }

      const contentItem = await this.galleryService.getSpotlight(source, contentId)

      if (!contentItem) {
        res.status(404).json({
          success: false,
          error: '🎭 This masterpiece seems to have vanished from our gallery.'
        } as ApiResponse<null>)
      }

      res.json({
        success: true,
        data: contentItem,
        meta: {
          spotlight: true,
          source,
          viewed_at: new Date().toISOString()
        }
      } as ApiResponse<ContentItem>)

    } catch (error) {
      console.error('Error getting spotlight content:', error)
      res.status(500).json({
        success: false,
        error: '🎪 Spotlight malfunction! Our techs are on it.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Get random content picks
   * Fun approach to random content
   */
  public getRandomPicks = async (req: Request, res: Response) => {
    try {
      const source = req.params.source as string
      const {
        count = 10,
        rating,
        exclude_tags
      } = req.query

      const randomPicks = await this.galleryService.getRandomPicks({
        source,
        count: parseInt(count as string),
        rating: rating as 'safe' | 'mature' | 'explicit' | undefined,
        excludeTags: exclude_tags as string | undefined
      })

      res.json({
        success: true,
        data: randomPicks,
        meta: {
          random_seed: Date.now(),
          source,
          count: randomPicks.length,
          surprise_level: '🎲 Maximum'
        }
      } as ApiResponse<ContentItem[]>)

    } catch (error) {
      console.error('Error getting random picks:', error)
      res.status(500).json({
        success: false,
        error: '🎲 Random generator got dizzy. Give it a moment!'
      } as ApiResponse<null>)
    }
  }

  /**
   * Get available gallery sources
   */
  public getAvailableSources = async (req: Request, res: Response) => {
    try {
      const sources = await this.galleryService.getAvailableSources()

      res.json({
        success: true,
        data: sources,
        meta: {
          total_sources: sources.length,
          updated_at: new Date().toISOString()
        }
      } as ApiResponse<GallerySource[]>)

    } catch (error) {
      console.error('Error getting available sources:', error)
      res.status(500).json({
        success: false,
        error: '📚 Gallery catalog is temporarily offline.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Get source statistics and metadata
   */
  public getSourceStats = async (req: Request, res: Response) => {
    try {
      const source = req.params.source as string

      const stats = await this.galleryService.getSourceStats(source)

      res.json({
        success: true,
        data: stats,
        meta: {
          source,
          stats_generated_at: new Date().toISOString()
        }
      } as ApiResponse<any>)

    } catch (error) {
      console.error('Error getting source stats:', error)
      res.status(500).json({
        success: false,
        error: '📊 Stats calculator needs a reboot!'
      } as ApiResponse<null>)
    }
  }

  /**
   * Download file proxy to bypass CORS restrictions
   */
  public downloadFile = async (req: Request, res: Response): Promise<void> => {
    try {
      console.log('🔍 [BACKEND] downloadFile called - Method:', req.method)
      
      // Handle OPTIONS preflight request
      if (req.method === 'OPTIONS') {
        console.log('✈️ [BACKEND] Handling OPTIONS preflight request')
        res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000')
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept')
        res.setHeader('Access-Control-Max-Age', '86400') // 24 hours
        res.status(204).end()
        return
      }
      
      const { url, filename } = req.query
      
      console.log('🔍 [BACKEND] downloadFile called with:', { 
        url, 
        filename, 
        origin: req.get('Origin'),
        referer: req.get('Referer'),
        userAgent: req.get('User-Agent')
      })
      
      if (!url || typeof url !== 'string') {
        console.log('❌ [BACKEND] Invalid URL provided')
        res.status(400).json({
          success: false,
          error: 'Valid URL required'
        })
        return
      }

      console.log(`📥 [BACKEND] Proxying download for: ${url}`)

      // Determine appropriate referer based on URL
      let referer = 'https://e621.net/' // Default referer
      if (url.includes('yande.re') || url.includes('assets.yande.re') || url.includes('files.yande.re')) {
        referer = 'https://yande.re/'
      } else if (url.includes('danbooru.donmai.us')) {
        referer = 'https://danbooru.donmai.us/'
      } else if (url.includes('e6ai.net')) {
        referer = 'https://e6ai.net/'
      }

      // Fetch the file with proper headers to bypass CORS/restrictions
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Referer': referer,
          'Accept': 'image/*,*/*;q=0.8'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Get content type and size
      const contentType = response.headers.get('content-type') || 'application/octet-stream'
      const contentLength = response.headers.get('content-length')

      // Set response headers for inline display (not download)
      res.setHeader('Content-Type', contentType)
      
      // Add CORS headers explicitly
      res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000')
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept')
      
      // Only add Content-Disposition if filename is explicitly requested
      if (filename) {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
        console.log('📎 [BACKEND] Set Content-Disposition to attachment with filename:', filename)
      } else {
        // For image display in browser, use inline disposition
        res.setHeader('Content-Disposition', 'inline')
        console.log('📎 [BACKEND] Set Content-Disposition to inline')
      }
      
      if (contentLength) {
        res.setHeader('Content-Length', contentLength)
        console.log('📏 [BACKEND] Content-Length set to:', contentLength)
      }
      
      console.log('🎯 [BACKEND] Response headers set:', {
        'Content-Type': contentType,
        'Content-Disposition': filename ? `attachment; filename="${filename}"` : 'inline',
        'Content-Length': contentLength,
        'Access-Control-Allow-Origin': 'http://localhost:3000'
      })

      // Stream the file data
      const body = response.body
      if (body) {
        const reader = body.getReader()
        
        const pump = async () => {
          const { done, value } = await reader.read()
          if (done) {
            res.end()
            return
          }
          res.write(Buffer.from(value))
          return pump()
        }
        
        await pump()
      } else {
        throw new Error('No response body')
      }

    } catch (error) {
      console.error('❌ Error downloading file:', error)
      res.status(500).json({
        success: false,
        error: 'Download failed'
      })
    }
  }
}