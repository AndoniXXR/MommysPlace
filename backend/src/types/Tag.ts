// Tag types - Rule-34 App Backend  
// TypeScript interfaces for tag data and search

export interface Tag {
  id: number
  name: string
  count: number
  type: TagType
  ambiguous?: boolean
}

export interface TagSearchParams {
  booruType: BooruType
  baseEndpoint: string
  tag: string
  order: 'count' | 'name'
  limit: number
}

export interface TagSuggestion {
  name: string
  count: number
  type: TagType
}

// Tag categories según diferentes Booru sites
export enum TagType {
  GENERAL = 0,
  ARTIST = 1, 
  COPYRIGHT = 3,
  CHARACTER = 4,
  SPECIES = 5,
  INVALID = 6,
  META = 7,
  LORE = 8
}

export interface TagCollection {
  id: string
  name: string
  tags: string[]
  created_at: string
  updated_at: string
  user_id?: string
}

// Import BooruType from Post types
import { BooruType } from './Post'