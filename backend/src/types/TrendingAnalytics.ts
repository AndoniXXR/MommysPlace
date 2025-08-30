export interface TrendingAnalytics {
  tag: string
  metric: 'popularity' | 'searches' | 'growth' | 'engagement'
  score: number
  growth: number
  rank: number
  timeframe: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all'
  previousRank?: number
  changeDirection?: 'up' | 'down' | 'stable'
  metadata?: {
    totalSearches?: number
    uniqueUsers?: number
    averageSessionTime?: number
    conversionRate?: number
  }
}