// TagSuggestion - Creative naming for tag discovery and suggestions
// Enhanced tag system with intelligent recommendations

export interface TagSuggestion {
  // Core tag information
  name: string                   // Tag name
  displayName?: string           // Formatted display name
  category: TagCategory          // Tag category
  
  // Relevance & popularity
  relevance: number              // Relevance score (0-1)
  popularity: number             // Popularity score (0-1)
  usageCount: number             // How many times used
  
  // Tag relationships
  aliases?: string[]             // Alternative names
  implications?: string[]        // Tags this implies
  related?: string[]             // Related tags
  conflicts?: string[]           // Conflicting tags
  
  // Search context
  matchType: MatchType           // How this tag matched the search
  highlightedName?: string       // Name with search terms highlighted
  searchRelevance?: number       // Specific relevance to search query
  
  // Visual & metadata
  color?: string                 // Category or custom color
  description?: string           // Tag description/definition
  examples?: string[]            // Example usage
  thumbnail?: string             // Representative image
  
  // Statistics & trends
  trending?: TrendingInfo        // Trending information
  seasonal?: boolean             // Has seasonal patterns
  peakPeriods?: string[]         // When tag is most popular
  
  // Content insights
  contentStats: {
    safeCount: number            // Safe content count
    matureCount: number          // Mature content count
    explicitCount: number        // Explicit content count
    totalContent: number         // Total content with this tag
    avgQuality?: number          // Average content quality
    recentActivity: number       // Recent usage (last 30 days)
  }
  
  // User context (when authenticated)
  userPreference?: {
    used: boolean                // User has used this tag
    favorited: boolean           // User favorited this tag
    blocked: boolean             // User blocked this tag
    frequency: number            // How often user uses it
  }
  
  // Discovery & recommendations
  discoveryReason?: DiscoveryReason  // Why this was suggested
  confidence: number             // Confidence in suggestion (0-1)
  experimental?: boolean         // Experimental/AI-generated suggestion
}

export type TagCategory = 
  | 'character'                  // Character names
  | 'series'                     // Anime/game series
  | 'artist'                     // Artist names
  | 'style'                      // Art styles
  | 'general'                    // General descriptive tags
  | 'meta'                       // Metadata tags
  | 'franchise'                  // Franchises/universes
  | 'theme'                      // Thematic content
  | 'technique'                  // Art techniques
  | 'mood'                       // Mood/atmosphere
  | 'color'                      // Color schemes
  | 'composition'                // Composition elements
  | 'custom'                     // User-defined category

export type MatchType = 
  | 'exact'                      // Exact name match
  | 'prefix'                     // Starts with search term
  | 'contains'                   // Contains search term
  | 'phonetic'                   // Phonetically similar
  | 'semantic'                   // Semantically related
  | 'fuzzy'                      // Fuzzy/typo-tolerant match
  | 'alias'                      // Matched via alias
  | 'related'                    // Related tag match
  | 'trending'                   // Popular/trending match

export interface TrendingInfo {
  isTrending: boolean            // Currently trending
  trendScore: number             // Trending intensity (0-1)
  growthRate: number             // Growth rate percentage
  timeframe: 'hour' | 'day' | 'week' | 'month'
  previousRank?: number          // Previous popularity rank
  currentRank: number            // Current popularity rank
  peakRank?: number              // Historical peak rank
}

export interface DiscoveryReason {
  type: 'search' | 'related' | 'trending' | 'personalized' | 'random' | 'similar' | 'context'
  explanation: string            // Human-readable explanation
  confidence: number             // Confidence in this reason (0-1)
  factors?: string[]             // Contributing factors
  
  // Context-specific data
  searchQuery?: string           // Original search that led to this
  baseTag?: string               // Tag this is related to
  userHistory?: boolean          // Based on user history
  aiGenerated?: boolean          // AI-suggested reason
}

// Search and filtering interfaces
export interface TagSearchQuery {
  // Basic search
  query: string                  // Search term
  source?: string                // Specific gallery source
  
  // Filtering
  categories?: TagCategory[]     // Filter by categories
  category?: TagCategory         // Single category filter
  minUsage?: number              // Minimum usage count
  maxSuggestions?: number        // Maximum suggestions to return
  limit?: number                 // Alias for maxSuggestions
  
  // Ranking preferences
  sort?: TagSortOption           // Sort preference
  boostTrending?: boolean        // Boost trending tags
  boostPersonal?: boolean        // Boost user's preferred tags
  
  // Context
  contextTags?: string[]         // Tags already selected
  excludeTags?: string[]         // Tags to exclude
  rating?: 'safe' | 'mature' | 'explicit' | 'all'
  
  // Advanced options
  includeSimilar?: boolean       // Include semantically similar
  includeAliases?: boolean       // Include tag aliases
  fuzzyMatching?: boolean        // Enable fuzzy matching
  experimentalAI?: boolean       // Include AI suggestions
}

export type TagSortOption = 
  | 'relevance'                  // Most relevant to search
  | 'popularity'                 // Most popular overall
  | 'alphabetical'               // Alphabetical order
  | 'recent'                     // Recently trending
  | 'usage'                      // Most used
  | 'quality'                    // Highest quality content
  | 'personalized'               // Personalized ranking

export interface TagAutocompleteResponse {
  suggestions: TagSuggestion[]
  meta: {
    query: string
    totalFound: number
    processingTime: number
    strategy: string             // Algorithm used
    hasMore: boolean            // More suggestions available
    filters: Record<string, any>
  }
  
  // Enhanced autocomplete features
  corrections?: {
    suggested: string            // Corrected query
    original: string            // Original query
    confidence: number          // Confidence in correction
  }
  
  // Context-aware enhancements
  contextual?: {
    currentTags: string[]       // Currently selected tags
    suggestedCombinations: string[]  // Recommended combinations
    popularWith: string[]       // Popular with current selection
  }
  
  // Discovery features
  discovery?: {
    trending: TagSuggestion[]   // Currently trending
    recommended: TagSuggestion[]// Personalized recommendations
    random: TagSuggestion[]     // Random discoveries
  }
}

// Advanced tag analytics and insights
export interface TagAnalytics {
  tag: string
  timeframe: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all'
  
  // Usage statistics
  usage: {
    total: number               // Total usage
    unique: number              // Unique users
    growth: number              // Growth percentage
    trend: 'rising' | 'falling' | 'stable'
  }
  
  // Content correlation
  content: {
    totalItems: number          // Total content items
    qualityDistribution: Record<string, number>
    ratingDistribution: Record<string, number>
    formatDistribution: Record<string, number>
  }
  
  // Relationship insights
  relationships: {
    stronglyRelated: string[]   // Strongly correlated tags
    weaklyRelated: string[]     // Weakly correlated tags
    emerging: string[]          // Emerging related tags
    declining: string[]         // Declining related tags
  }
  
  // User behavior
  userBehavior?: {
    averageSession: number      // Average session duration
    repeatUsage: number         // Repeat usage rate
    abandonment: number         // Search abandonment rate
    satisfaction: number        // User satisfaction score
  }
}