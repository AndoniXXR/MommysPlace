// GallerySource - Creative naming for content sources
// Replaces "BooruSource" with artistic gallery terminology

export interface GallerySource {
  // Source identification
  id: string                      // Unique identifier (e.g., "cosmic-gallery")
  name: string                    // Display name (e.g., "Cosmic Art Gallery")
  displayName: string             // Friendly name for UI
  
  // Source configuration  
  baseUrl: string                 // API base URL
  endpoints: {
    feed: string                  // Posts/content endpoint
    search: string                // Search endpoint
    tags: string                  // Tags endpoint
    details: string               // Single item endpoint
    random?: string               // Random content endpoint
  }
  
  // API specifications
  apiVersion: string              // API version
  rateLimit: {
    requests: number              // Requests per window
    windowMs: number              // Rate limit window
    burstLimit?: number           // Burst allowance
  }
  
  // Content capabilities
  features: {
    search: boolean               // Supports search
    tags: boolean                 // Has tag system
    ratings: boolean              // Has rating system
    favorites: boolean            // Supports favorites
    comments: boolean             // Has comments
    uploads: boolean              // Allows uploads
    userProfiles: boolean         // Has user profiles
    collections: boolean          // Supports collections
    ai: boolean                   // Has AI-generated content
  }
  
  // Content metadata
  contentTypes: ContentType[]     // Supported media types
  ratings: RatingSystem          // Rating/content system
  tagSystem: TagSystemInfo       // Tag system details
  
  // Quality & reliability
  status: 'active' | 'maintenance' | 'deprecated' | 'offline'
  reliability: {
    uptime: number                // Uptime percentage
    avgResponseTime: number       // Average response time (ms)
    lastChecked: string           // Last health check
    issues?: string[]             // Known issues
  }
  
  // Statistics
  stats: {
    totalContent: number          // Total content items
    dailyActive?: number          // Daily active posts
    lastUpdate: string            // Last content update
    popularTags: string[]         // Most popular tags
  }
  
  // Integration details
  authentication?: {
    required: boolean             // Requires auth
    method: 'apiKey' | 'oauth' | 'session' | 'none'
    scopes?: string[]             // Required scopes
  }
  
  // Display & branding
  branding: {
    primaryColor: string          // Brand primary color
    logoUrl?: string              // Logo image URL
    bannerUrl?: string            // Banner image URL
    theme: 'dark' | 'light' | 'auto'
  }
  
  // Content policies
  policies: {
    termsUrl?: string             // Terms of service
    privacyUrl?: string           // Privacy policy
    contentPolicy?: string        // Content guidelines
    dmca?: boolean                // DMCA compliance
    ageVerification: boolean      // Age verification required
  }
  
  // Technical specifications
  technical: {
    imageFormats: string[]        // Supported image formats
    videoFormats: string[]        // Supported video formats
    maxResolution?: string        // Max resolution supported
    maxFileSize?: number          // Max file size in MB
    cdnEnabled: boolean           // CDN optimization
    cacheHeaders: boolean         // Proper cache headers
  }
  
  // Regional & accessibility
  accessibility: {
    languages: string[]           // Supported languages
    regions: string[]             // Supported regions
    restricted?: string[]         // Restricted regions
    localizedContent: boolean     // Has localized content
  }
  
  // Community features
  community?: {
    forums: boolean               // Has forums/discussions
    messaging: boolean            // Direct messaging
    groups: boolean               // User groups
    events: boolean               // Community events
    moderation: 'community' | 'staff' | 'ai' | 'hybrid'
  }
  
  // Metadata
  createdAt: string              // When source was added
  updatedAt: string              // Last configuration update
  maintainer?: string            // Who maintains this source
  documentation?: string         // API documentation URL
}

export interface ContentType {
  type: 'image' | 'video' | 'audio' | 'document' | 'animation'
  formats: string[]              // Supported formats
  maxSize?: number               // Max size in MB
  features: string[]             // Special features (e.g., 'animated', 'interactive')
}

export interface RatingSystem {
  type: 'safe-mature-explicit' | 'age-based' | 'custom' | 'none'
  levels: RatingLevel[]
  defaultRating: string
  enforced: boolean              // Whether rating is enforced
  ageGate: boolean               // Age verification required
}

export interface RatingLevel {
  id: string                     // Rating identifier
  name: string                   // Display name
  description: string            // What this rating covers
  minAge?: number                // Minimum age requirement
  color?: string                 // UI color code
  icon?: string                  // Icon representation
}

export interface TagSystemInfo {
  hierarchical: boolean          // Supports tag hierarchy
  aliases: boolean               // Supports tag aliases
  implications: boolean          // Tag implications system
  maxTags?: number               // Max tags per content
  suggestionsEnabled: boolean    // Auto-suggestions available
  userCreated: boolean           // Users can create tags
  moderated: boolean             // Tags are moderated
  categories: TagCategory[]      // Tag categories
}

export interface TagCategory {
  id: string                     // Category identifier
  name: string                   // Display name
  color: string                  // UI color
  description?: string           // Category description
  prefix?: string                // Tag prefix (e.g., "artist:")
  priority?: number              // Display priority
}

export interface GallerySourceConfig {
  // Connection settings
  timeout: number                // Request timeout (ms)
  retries: number                // Retry attempts
  backoff: 'exponential' | 'linear' | 'fixed'
  
  // Caching strategy
  cache: {
    enabled: boolean
    ttl: number                  // Cache TTL in seconds
    strategy: 'aggressive' | 'conservative' | 'disabled'
  }
  
  // Content processing
  processing: {
    thumbnails: boolean          // Generate thumbnails
    optimization: boolean        // Optimize images
    resizing: boolean            // Auto-resize large images
    watermark?: boolean          // Add watermarks
  }
  
  // Monitoring & analytics
  monitoring: {
    enabled: boolean
    healthChecks: boolean
    analytics: boolean
    errorReporting: boolean
  }
}

// Source discovery and management
export interface SourceDiscoveryQuery {
  status?: 'active' | 'maintenance' | 'deprecated' | 'offline'
  features?: string[]            // Required features
  contentTypes?: string[]        // Required content types
  rating?: string                // Rating system type
  region?: string                // Regional availability
  authenticated?: boolean        // Authentication required
  
  // Sorting
  sort?: 'name' | 'popularity' | 'reliability' | 'content-count' | 'updated'
  order?: 'asc' | 'desc'
}

export interface SourceHealthCheck {
  sourceId: string
  status: 'healthy' | 'degraded' | 'offline' | 'error'
  responseTime: number           // In milliseconds
  lastChecked: string            // ISO datetime
  issues?: string[]              // List of issues found
  details?: {
    endpoints: Record<string, boolean>  // Endpoint availability
    features: Record<string, boolean>   // Feature availability
    performance: Record<string, number> // Performance metrics
  }
}