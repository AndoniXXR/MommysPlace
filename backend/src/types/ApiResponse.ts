// ApiResponse - Standardized API response structure
// Creative and consistent response format for all endpoints

export interface ApiResponse<T = any> {
  // Core response structure
  success: boolean               // Operation success status
  data?: T                       // Response payload
  error?: string                 // Error message (when success: false)
  
  // Metadata and context
  meta?: ResponseMetadata        // Additional response metadata
  pagination?: PaginationInfo    // Pagination details (for lists)
  cache?: CacheInfo              // Cache information
  
  // Request tracking
  requestId?: string             // Unique request identifier
  timestamp?: string             // Response timestamp (ISO)
  version?: string               // API version used
}

export interface ResponseMetadata {
  // Timing information
  executionTime?: number         // Processing time in milliseconds
  cacheHit?: boolean             // Whether response was cached
  source?: string                // Data source identifier
  
  // Content context
  query?: string                 // Original query/search term
  filters?: Record<string, any>  // Applied filters
  sort?: string                  // Sort method used
  
  // Statistics
  totalFound?: number            // Total items found (before pagination)
  resultsShown?: number          // Number of results in current response
  qualityScore?: number          // Overall result quality score
  
  // Creative additions for enhanced UX
  searchStrategy?: string        // Algorithm used ("intelligent_discovery", "semantic_search")
  recommendation?: boolean       // Whether results include recommendations
  personalized?: boolean         // Whether results are personalized
  contextAware?: boolean         // Whether context was considered
  
  // Performance insights
  performance?: {
    searchTime: number           // Search execution time
    renderTime?: number          // Client render time estimate
    optimizationLevel: 'basic' | 'enhanced' | 'maximum'
  }
  
  // User engagement hints
  suggestions?: {
    relatedQueries?: string[]    // Related search suggestions
    improveSearch?: string[]     // How to improve search
    tryInstead?: string[]        // Alternative searches
  }
  
  // System status
  systemStatus?: 'optimal' | 'degraded' | 'maintenance'
  
  // Fun/creative elements (matching the app's creative theme)
  inspirationalQuote?: string    // Optional fun element
  discoveryLevel?: string        // "🔍 Explorer", "⭐ Expert"
  achievement?: string           // User achievement unlocked
  
  // Error handling extensions
  suggestion?: string            // Suggestion for user
  validationErrors?: any[]       // Validation error details
  debug?: any                    // Debug information
  incident?: string              // Incident ID for errors
  
  // Request tracking
  requestId?: string             // Request identifier
  totalSources?: number          // Total available sources
  total_sources?: number         // Alias for totalSources
  
  // Additional flexible properties
  statusCode?: number            // HTTP status code
  availableEndpoints?: any       // Available API endpoints
  totalErrors?: number           // Number of errors
  [key: string]: any             // Allow any additional properties
}

export interface PaginationInfo {
  // Current page info
  page: number                   // Current page number (1-based)
  limit: number                  // Items per page
  total: number                  // Total items available
  
  // Calculated pagination
  totalPages: number             // Total number of pages
  hasNextPage: boolean           // Whether next page exists
  hasPreviousPage: boolean       // Whether previous page exists
  
  // Navigation helpers
  nextPage?: number              // Next page number
  previousPage?: number          // Previous page number
  firstPage: number              // Always 1
  lastPage: number               // Last page number
  
  // Range information
  startIndex: number             // Starting index of current page items
  endIndex: number               // Ending index of current page items
  
  // Performance considerations
  estimatedTotal?: boolean       // Whether total is estimated
  maxPages?: number              // Maximum pages allowed
  
  // Creative pagination features
  jumpPages?: number[]           // Suggested page jumps
  loadMoreAvailable?: boolean    // Infinite scroll availability
  batchSize?: number             // Optimal batch size for loading
}

export interface CacheInfo {
  // Cache status
  cached: boolean                // Whether response was cached
  cacheKey?: string              // Cache key identifier
  
  // Cache timing
  cachedAt?: string              // When item was cached (ISO)
  expiresAt?: string             // When cache expires (ISO)
  ttl?: number                   // Time to live in seconds
  age?: number                   // Cache age in seconds
  
  // Cache performance
  cacheHitRatio?: number         // Cache hit ratio (0-1)
  freshness?: 'fresh' | 'stale' | 'expired'
  
  // Cache strategy
  strategy?: 'aggressive' | 'conservative' | 'dynamic'
  layer?: 'memory' | 'redis' | 'cdn' | 'hybrid'
}

// Specialized response types
export interface ErrorResponse extends ApiResponse<null> {
  success: false
  error: string
  errorCode?: string             // Machine-readable error code
  errorType?: 'validation' | 'authentication' | 'authorization' | 'rate_limit' | 'server_error' | 'not_found'
  details?: Record<string, any>  // Additional error context
  
  // User-friendly error enhancements
  suggestion?: string            // What user should try instead
  documentation?: string         // Link to relevant docs
  support?: string               // Support contact info
  
  // Technical debugging (dev mode only)
  debug?: {
    stack?: string               // Error stack trace
    query?: Record<string, any>  // Original query parameters
    headers?: Record<string, string> // Request headers
  }
}

export interface SuccessResponse<T> extends ApiResponse<T> {
  success: true
  data: T
  
  // Success-specific enhancements
  operation?: string             // Operation performed
  resourceId?: string | number   // ID of created/modified resource
  affected?: number              // Number of items affected
  
  // Creative success feedback
  message?: string               // Success message
  celebration?: string           // Fun success indicator ("🎉", "⚡")
  nextSteps?: string[]           // Suggested next actions
}

// Utility types for common response patterns
export type ListResponse<T> = SuccessResponse<T[]> & Required<Pick<ApiResponse, 'pagination'>>
export type SingleResponse<T> = SuccessResponse<T>
export type CreatedResponse<T> = SuccessResponse<T> & { resourceId: string | number }
export type UpdatedResponse<T> = SuccessResponse<T> & { affected: number }
export type DeletedResponse = SuccessResponse<null> & { affected: number }

// Response builder utilities (for controllers)
export class ResponseBuilder {
  static success<T>(data: T, meta?: ResponseMetadata): SuccessResponse<T> {
    return {
      success: true,
      data,
      meta,
      timestamp: new Date().toISOString()
    }
  }
  
  static error(message: string, errorType?: ErrorResponse['errorType'], details?: any): ErrorResponse {
    return {
      success: false,
      error: message,
      errorType,
      details,
      timestamp: new Date().toISOString()
    }
  }
  
  static paginated<T>(
    items: T[], 
    pagination: PaginationInfo, 
    meta?: ResponseMetadata
  ): ListResponse<T> {
    return {
      success: true,
      data: items,
      pagination,
      meta,
      timestamp: new Date().toISOString()
    }
  }
}