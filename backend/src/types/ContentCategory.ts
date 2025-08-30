export interface ContentCategory {
  id: string
  name: string
  description: string
  color: string
  count: number
  trending: boolean
  examples: string[]
  subcategories?: ContentCategory[]
  parentCategory?: string
  priority?: number
  metadata?: Record<string, any>
}