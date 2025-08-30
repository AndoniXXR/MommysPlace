// MediaMetadata - Creative naming for media processing and variants
// Enhanced media handling with optimization and accessibility

export interface MediaMetadata {
  // Core identification
  id: string                     // Unique variant identifier
  originalId: string | number    // Original media identifier
  source: string                 // Gallery source
  
  // Media specifications
  url: string                    // Direct media URL
  format: MediaFormat            // File format
  quality: QualityLevel          // Quality/resolution level
  
  // Dimensions and sizing
  dimensions: {
    width: number
    height: number
    aspectRatio: number
    orientation: 'portrait' | 'landscape' | 'square'
  }
  
  // File information
  fileInfo: {
    size: number                 // File size in bytes
    sizeFormatted: string        // Human-readable size
    checksum?: string            // File integrity checksum
    mimeType: string             // MIME type
    encoding?: string            // File encoding
  }
  
  // Processing status
  processing: {
    status: ProcessingStatus
    optimized: boolean           // Whether file is optimized
    compressed: boolean          // Whether file is compressed
    watermarked?: boolean        // Whether watermark is applied
    processed: boolean           // Whether processing is complete
    processingTime?: number      // Processing time in milliseconds
  }
  
  // Visual characteristics
  visual?: {
    dominantColors: string[]     // Extracted dominant colors
    palette: ColorPalette        // Full color palette
    brightness: number           // Brightness level (0-1)
    contrast: number             // Contrast level (0-1)
    saturation: number           // Saturation level (0-1)
    sharpness?: number           // Sharpness score (0-1)
  }
  
  // Content analysis (AI-powered)
  analysis?: {
    contentType: ContentAnalysisType[]
    aiConfidence: number         // AI analysis confidence (0-1)
    safetyScore: number          // Content safety score (0-1)
    qualityScore: number         // Visual quality score (0-1)
    tags: string[]               // Auto-generated tags
    description?: string         // AI-generated description
    mature: boolean              // Contains mature content
  }
  
  // Performance metrics
  performance: {
    loadTime?: number            // Average load time (ms)
    cacheability: 'high' | 'medium' | 'low' | 'none'
    bandwidth: number            // Bandwidth usage estimate
    compressionRatio?: number    // Compression efficiency
    downloadSpeed?: number       // Average download speed
  }
  
  // Accessibility features
  accessibility?: {
    altText?: string             // Alternative text description
    longDescription?: string     // Extended description
    colorBlindFriendly: boolean  // Color blind accessible
    highContrast: boolean        // High contrast version available
    audioDescription?: string    // Audio description (for videos)
    captions?: boolean           // Has captions (for videos)
  }
  
  // Technical metadata
  technical: {
    bitDepth?: number            // Color bit depth
    colorSpace?: string          // Color space (sRGB, Adobe RGB, etc.)
    dpi?: number                 // Resolution in DPI
    compression?: string         // Compression algorithm used
    interlaced?: boolean         // Interlaced (for applicable formats)
    animated?: boolean           // Contains animation
    duration?: number            // Duration in seconds (for videos/gifs)
    frameRate?: number           // Frame rate (for videos)
    bitrate?: number             // Bitrate (for videos/audio)
  }
  
  // Optimization variants
  variants?: MediaVariant[]      // Available size/quality variants
  thumbnails: ThumbnailSet       // Thumbnail collection
  
  // Usage and statistics
  usage?: {
    views: number                // View count for this variant
    downloads: number            // Download count
    bandwidth: number            // Total bandwidth used
    cacheHits: number            // Cache hit count
    lastAccessed?: string        // Last access timestamp
  }
  
  // Metadata timestamps
  timestamps: {
    created: string              // When variant was created
    processed?: string           // When processing completed
    lastModified?: string        // Last modification
    expires?: string             // Expiration date (if applicable)
  }
  
  // Storage and delivery
  storage?: {
    provider: 'local' | 'cdn' | 's3' | 'cloudinary' | 'custom'
    region?: string              // Storage region
    bucket?: string              // Storage bucket/container
    path: string                 // Storage path
    public: boolean              // Publicly accessible
    encrypted?: boolean          // File encryption status
  }
  
  // Transformation history
  transformations?: Transformation[]  // Applied transformations
  
  // Rights and licensing
  rights?: {
    copyright?: string           // Copyright information
    license?: string             // License type
    attribution?: string         // Attribution requirements
    commercial: boolean          // Commercial use allowed
    derivative: boolean          // Derivative works allowed
  }
}

export type MediaFormat = 
  | 'jpg' | 'jpeg'              // JPEG images
  | 'png'                       // PNG images  
  | 'webp'                      // WebP images
  | 'gif'                       // GIF animations
  | 'svg'                       // SVG vectors
  | 'bmp'                       // Bitmap images
  | 'tiff'                      // TIFF images
  | 'mp4'                       // MP4 videos
  | 'webm'                      // WebM videos
  | 'avi'                       // AVI videos
  | 'mov'                       // MOV videos
  | 'mkv'                       // MKV videos
  | 'mp3'                       // MP3 audio
  | 'wav'                       // WAV audio
  | 'ogg'                       // OGG audio/video

export type QualityLevel = 
  | 'thumbnail'                  // Small preview (150-300px)
  | 'preview'                    // Medium preview (600-800px)
  | 'standard'                   // Standard quality (1200-1600px)
  | 'high'                       // High quality (1800-2400px)
  | 'ultra'                      // Ultra quality (2400px+)
  | 'original'                   // Original unprocessed

export type ProcessingStatus = 
  | 'pending'                    // Awaiting processing
  | 'processing'                 // Currently being processed
  | 'completed'                  // Successfully processed
  | 'failed'                     // Processing failed
  | 'skipped'                    // Processing skipped
  | 'optimized'                  // Fully optimized

export type ContentAnalysisType = 
  | 'photo'                      // Photography
  | 'illustration'               // Digital illustration
  | 'digital_art'                // Digital artwork
  | 'traditional_art'            // Traditional media
  | 'anime'                      // Anime-style art
  | 'manga'                      // Manga-style art
  | 'cartoon'                    // Cartoon style
  | 'realistic'                  // Realistic rendering
  | 'abstract'                   // Abstract art
  | 'pixel_art'                  // Pixel art
  | '3d_render'                  // 3D rendered
  | 'screenshot'                 // Game/app screenshot
  | 'meme'                       // Meme content
  | 'text'                       // Text-based content

export interface ColorPalette {
  primary: string                // Primary color (hex)
  secondary: string              // Secondary color (hex)
  accent: string                 // Accent color (hex)
  background: string             // Background color (hex)
  palette: string[]              // Full color palette (hex array)
  vibrant?: string               // Most vibrant color
  muted?: string                 // Most muted color
  warm: boolean                  // Warm color scheme
  cool: boolean                  // Cool color scheme
  monochrome: boolean            // Monochromatic
}

export interface MediaVariant {
  id: string                     // Variant identifier
  quality: QualityLevel          // Quality level
  format: MediaFormat            // File format
  dimensions: {
    width: number
    height: number
  }
  fileSize: number               // Size in bytes
  url: string                    // Access URL
  optimized: boolean             // Optimization status
  responsive?: boolean           // Responsive variant
  retina?: boolean               // High-DPI variant
}

export interface ThumbnailSet {
  tiny: MediaVariant             // 64x64 or smallest
  small: MediaVariant            // 150x150
  medium: MediaVariant           // 300x300
  large: MediaVariant            // 600x600
  adaptive?: MediaVariant[]      // Adaptive thumbnails
}

export interface Transformation {
  id: string                     // Transformation identifier
  type: TransformationType       // Type of transformation
  parameters: Record<string, any> // Transformation parameters
  appliedAt: string              // When transformation was applied
  processingTime: number         // Time taken (ms)
  quality: number                // Quality after transformation (0-1)
  fileSize: {
    before: number
    after: number
    savings: number              // Percentage savings
  }
}

export type TransformationType = 
  | 'resize'                     // Resize operation
  | 'crop'                       // Crop operation
  | 'compress'                   // Compression
  | 'format_convert'             // Format conversion
  | 'optimize'                   // General optimization
  | 'watermark'                  // Watermark addition
  | 'color_adjust'               // Color adjustment
  | 'filter'                     // Filter application
  | 'upscale'                    // AI upscaling
  | 'denoise'                    // Noise reduction
  | 'sharpen'                    // Sharpening

// Media processing configuration
export interface ProcessingConfig {
  quality: {
    jpeg: number                 // JPEG quality (0-100)
    webp: number                 // WebP quality (0-100)
    png: boolean                 // PNG optimization
  }
  
  resize: {
    algorithm: 'lanczos' | 'bicubic' | 'bilinear' | 'nearest'
    upscaleLimit: number         // Max upscale factor
    preserveAspect: boolean      // Preserve aspect ratio
  }
  
  compression: {
    aggressive: boolean          // Aggressive compression
    lossless: boolean            // Prefer lossless when possible
    progressive: boolean         // Progressive JPEG
  }
  
  optimization: {
    stripMetadata: boolean       // Remove EXIF data
    progressive: boolean         // Progressive loading
    interlaced: boolean          // Interlaced PNG/GIF
  }
  
  ai: {
    enabled: boolean             // AI processing enabled
    contentAnalysis: boolean     // Content analysis
    upscaling: boolean           // AI upscaling
    enhancement: boolean         // AI enhancement
  }
}