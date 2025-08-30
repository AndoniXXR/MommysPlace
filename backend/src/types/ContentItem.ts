// ContentItem - Creative naming for media content
// Replaces "Post" with more artistic terminology

export interface ContentItem {
  // Core identification
  id: number
  source: string                    // Gallery source identifier
  originalId?: string | number      // Source-specific ID

  // Visual content
  previewUrl: string               // Thumbnail/preview image
  showcaseUrl: string              // Full resolution display
  originalUrl?: string             // Original file URL
  
  // Media properties
  dimensions: {
    width: number
    height: number
    aspectRatio?: number
  }
  fileSize?: number                // In bytes
  format: 'jpg' | 'png' | 'gif' | 'webp' | 'mp4' | 'webm'
  duration?: number                // For videos/animations
  
  // Content metadata
  title?: string
  description?: string
  tags: string[]                   // Content tags
  rating: 'safe' | 'mature' | 'explicit'
  quality?: {
    score: number                  // Quality rating 0-100
    votes?: number                 // Number of quality votes
  }

  // Creator information
  artist?: {
    name: string
    profile?: string
    verified?: boolean
  }
  
  // Engagement metrics
  stats: {
    views: number
    favorites: number
    downloads?: number
    comments?: number
    upvotes?: number
    downvotes?: number
  }
  
  // Additional properties for backward compatibility
  views?: number                  // Legacy views property
  
  // Temporal data
  createdAt: string               // ISO datetime
  publishedAt?: string            // When published on source
  lastModified?: string           // Last metadata update
  
  // Content relationships  
  series?: {
    name: string
    episode?: number
    season?: number
  }
  characters?: string[]           // Character names
  franchise?: string              // Franchise/universe
  
  // Technical metadata
  variants?: MediaVariant[]       // Different resolutions/formats
  palette?: string[]              // Dominant colors
  aiGenerated?: boolean           // AI-generated content flag
  
  // Moderation & safety
  contentWarnings?: string[]      // Content warnings
  ageRestriction?: number         // Minimum age
  reportCount?: number            // Number of reports
  moderationStatus?: 'approved' | 'pending' | 'flagged' | 'removed'
  
  // User interaction (when authenticated)
  userActions?: {
    favorited: boolean
    downloaded: boolean
    rated?: number
    inCollections?: string[]      // Collection IDs
  }
  
  // Search & discovery
  searchRelevance?: number        // Relevance score for search results
  trendingScore?: number          // Trending algorithm score
  recommendationReason?: string   // Why this was recommended
}

export interface MediaVariant {
  id: string
  url: string
  quality: 'thumbnail' | 'preview' | 'optimal' | 'original'
  format: 'jpg' | 'png' | 'webp' | 'gif' | 'mp4' | 'webm'
  dimensions: {
    width: number
    height: number
  }
  fileSize: number
  optimized?: boolean             // Whether this variant is optimized
}

export interface ContentSearchQuery {
  // Gallery source
  source?: string                 // Specific gallery to search
  endpoint?: string               // API endpoint override
  
  // Content filters
  tags?: string                   // Tag query string
  excludeTags?: string            // Tags to exclude
  rating?: 'safe' | 'mature' | 'explicit' | 'all'
  minQuality?: number             // Minimum quality score
  quality?: string                // Quality filter string
  
  // Media filters
  formats?: string[]              // File formats to include
  minResolution?: string          // "1920x1080"
  maxFileSize?: number            // Max file size in bytes
  aspectRatio?: 'portrait' | 'landscape' | 'square' | 'any'
  
  // Temporal filters
  dateRange?: {
    from?: string                 // ISO date
    to?: string                   // ISO date
  }
  
  // Sorting & pagination
  sort?: 'score' | 'recent' | 'trending' | 'popular' | 'random' | 'oldest'
  order?: 'asc' | 'desc'
  page?: number
  limit?: number
  
  // Advanced filters
  hasArtist?: boolean
  hasSeries?: boolean
  minFavorites?: number
  aiGenerated?: boolean | 'exclude'
  
  // User context (for personalization)
  userId?: string
  personalizedSort?: boolean
}

export interface ContentFeedResponse {
  items: ContentItem[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
  filters: {
    appliedTags: string[]
    rating: string
    source: string
    sort: string
  }
  meta: {
    searchTime: number            // Search execution time in ms
    source: string
    cacheHit?: boolean
    recommendations?: ContentItem[] // Related content
  }
}