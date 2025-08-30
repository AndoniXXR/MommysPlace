// Post types - Rule-34 App Backend
// TypeScript interfaces for post data from different Booru sites

export interface Post {
  id: number
  hash: string
  width: number
  height: number
  file_url: string
  sample_url?: string
  preview_url: string
  tags: string[]
  rating: 'safe' | 'questionable' | 'explicit'
  score: number
  source?: string
  created_at: string
  updated_at?: string
  file_size: number
  file_ext: string
  parent_id?: number
  has_children: boolean
  has_comments: boolean
  has_notes: boolean
  change?: number
  // Booru-specific fields
  booruType: BooruType
  directory?: string
  image?: string
  owner?: string
  creator_id?: number
  // Metadata
  metadata?: PostMetadata
}

export interface PostMetadata {
  artist?: string[]
  character?: string[]
  copyright?: string[]
  general?: string[]
  meta?: string[]
}

export interface PostSearchParams {
  booruType: BooruType
  baseEndpoint: string
  limit: number
  pageID: number
  tags: string
  order: 'score' | 'id' | 'random'
  rating?: 'safe' | 'explicit'
  score?: string
}

export interface RandomPostsParams {
  booruType: BooruType
  limit: number
  rating?: 'safe' | 'explicit'
}

// Booru type enum
export type BooruType = 
  | 'rule34.xxx'
  | 'e621.net' 
  | 'gelbooru.com'
  | 'danbooru.donmai.us'
  | 'rule34.paheal.net'
  | 'realbooru.com'