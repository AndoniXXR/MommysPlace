export interface Category {
  name: string
  image: string
  url?: string
}

export interface Domain {
  name: string
  icon: string
  categories: Category[]
  baseUrl: string
}

export interface Post {
  id: string
  title?: string
  tags: string[]
  imageUrl: string
  thumbnailUrl: string
  source: string
  rating: 'safe' | 'questionable' | 'explicit'
  score?: number
  createdAt: string
}

export interface ApiResponse<T> {
  data: T
  success: boolean
  message?: string
}