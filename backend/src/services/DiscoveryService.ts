import axios from 'axios'
import NodeCache from 'node-cache'
import { TagSuggestion, TagSearchQuery, TagAutocompleteResponse, TagCategory, MatchType } from '../types/TagSuggestion'

export class DiscoveryService {
  private cache: NodeCache
  private popularTags: Map<string, TagSuggestion[]>

  constructor() {
    this.cache = new NodeCache({ stdTTL: 300, checkperiod: 60 })
    this.popularTags = new Map()
    this.initializePopularTags()
  }

  private initializePopularTags() {
    const defaultTags: TagSuggestion[] = [
      {
        name: 'pokemon', displayName: 'Pokémon', category: 'franchise',
        relevance: 0.95, popularity: 0.9, usageCount: 125000,
        matchType: 'exact', trending: { isTrending: true, trendScore: 0.8, growthRate: 15, timeframe: 'week', currentRank: 1 },
        contentStats: { safeCount: 80000, matureCount: 30000, explicitCount: 15000, totalContent: 125000, recentActivity: 1500 },
        discoveryReason: { type: 'trending', explanation: 'Currently trending due to new game release', confidence: 0.9 },
        confidence: 0.95
      },
      {
        name: 'anime', displayName: 'Anime', category: 'style',
        relevance: 0.92, popularity: 0.85, usageCount: 200000,
        matchType: 'exact', 
        contentStats: { safeCount: 120000, matureCount: 50000, explicitCount: 30000, totalContent: 200000, recentActivity: 2000 },
        discoveryReason: { type: 'trending', explanation: 'Always popular anime-style art', confidence: 0.85 },
        confidence: 0.92
      },
      {
        name: 'manga', displayName: 'Manga', category: 'style',
        relevance: 0.88, popularity: 0.75, usageCount: 95000,
        matchType: 'exact',
        contentStats: { safeCount: 70000, matureCount: 20000, explicitCount: 5000, totalContent: 95000, recentActivity: 800 },
        discoveryReason: { type: 'related', explanation: 'Related to anime content', confidence: 0.8 },
        confidence: 0.88
      }
    ]

    this.popularTags.set('global', defaultTags)
  }

  public async searchTags(query: TagSearchQuery): Promise<TagSuggestion[]> {
    const cacheKey = `search:${JSON.stringify(query)}`
    const cached = this.cache.get<TagSuggestion[]>(cacheKey)
    if (cached) return cached

    try {
      const results = await this.performTagSearch(query)
      this.cache.set(cacheKey, results, 600)
      return results
    } catch (error) {
      return this.getFallbackTags(query.query)
    }
  }

  private async performTagSearch(query: TagSearchQuery): Promise<TagSuggestion[]> {
    const searchTerm = query.query.toLowerCase().trim()
    const allTags = this.popularTags.get('global') || []
    
    const exactMatches = allTags.filter(tag => 
      tag.name.toLowerCase() === searchTerm ||
      tag.displayName?.toLowerCase() === searchTerm
    )

    const prefixMatches = allTags.filter(tag => 
      tag.name.toLowerCase().startsWith(searchTerm) ||
      tag.displayName?.toLowerCase().startsWith(searchTerm)
    ).filter(tag => !exactMatches.includes(tag))

    const containsMatches = allTags.filter(tag => 
      tag.name.toLowerCase().includes(searchTerm) ||
      tag.displayName?.toLowerCase().includes(searchTerm) ||
      tag.aliases?.some(alias => alias.toLowerCase().includes(searchTerm))
    ).filter(tag => !exactMatches.includes(tag) && !prefixMatches.includes(tag))

    const results = [...exactMatches, ...prefixMatches, ...containsMatches]
      .slice(0, query.maxSuggestions || 10)
      .map(tag => this.enhanceTagForSearch(tag, searchTerm))

    if (query.source) {
      return await this.fetchSourceSpecificTags(query.source, query.query, results)
    }

    return results
  }

  private enhanceTagForSearch(tag: TagSuggestion, searchTerm: string): TagSuggestion {
    const enhanced = { ...tag }
    
    if (tag.name.toLowerCase() === searchTerm) {
      enhanced.matchType = 'exact'
      enhanced.relevance = 1.0
    } else if (tag.name.toLowerCase().startsWith(searchTerm)) {
      enhanced.matchType = 'prefix'
      enhanced.relevance = 0.9
    } else {
      enhanced.matchType = 'contains'
      enhanced.relevance = 0.7
    }

    enhanced.highlightedName = this.highlightSearchTerm(tag.name, searchTerm)
    return enhanced
  }

  private highlightSearchTerm(text: string, term: string): string {
    const regex = new RegExp(`(${term})`, 'gi')
    return text.replace(regex, '<mark>$1</mark>')
  }

  private async fetchSourceSpecificTags(source: string, query: string, fallback: TagSuggestion[]): Promise<TagSuggestion[]> {
    try {
      if (source === 'danbooru') {
        const response = await axios.get(`https://danbooru.donmai.us/tags.json`, {
          params: { 'search[name_matches]': `*${query}*`, limit: 10 },
          timeout: 5000,
          headers: { 'User-Agent': 'Rule34App/1.0' }
        })

        return response.data.map((tag: any) => this.transformDanbooruTag(tag, query))
      } else if (source === 'gelbooru') {
        // For Gelbooru, use simulated data since XML parsing is complex in Node.js
        return this.generateSimulatedTags(query, 10)
      } else if (source === 'e6ai') {
        // E6AI follows e621-like API structure
        const response = await axios.get('https://e6ai.net/tags.json', {
          params: {
            'search[name_matches]': query,
            'search[order]': 'count',
            limit: 10
          },
          headers: {
            'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)',
            'Accept': 'application/json'
          },
          timeout: 15000
        })

        return response.data.map((tag: any) => this.transformE6aiTag(tag, query))
      } else if (source === 'yandere') {
        // Yande.re uses tag search API
        const response = await axios.get('https://yande.re/tag.json', {
          params: {
            name: `*${query}*`,
            order: 'count',
            limit: 10
          },
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            'Accept': 'application/json'
          },
          timeout: 10000
        })

        return response.data.map((tag: any) => this.transformYandereTag(tag, query))
      }
    } catch (error) {
      console.warn(`Failed to fetch tags from ${source}:`, error)
    }

    return fallback
  }

  private transformDanbooruTag(tag: any, searchTerm: string): TagSuggestion {
    return {
      name: tag.name,
      displayName: tag.name.replace(/_/g, ' '),
      category: this.mapDanbooruCategory(tag.category),
      relevance: this.calculateRelevance(tag.name, searchTerm),
      popularity: Math.min(tag.post_count / 10000, 1),
      usageCount: tag.post_count || 0,
      matchType: this.getMatchType(tag.name, searchTerm),
      contentStats: {
        safeCount: 0,
        matureCount: 0, 
        explicitCount: 0,
        totalContent: tag.post_count || 0,
        recentActivity: 0
      },
      discoveryReason: {
        type: 'search',
        explanation: `Found in ${tag.category} category`,
        confidence: 0.8
      },
      confidence: 0.8
    }
  }

  private transformE6aiTag(tag: any, searchTerm: string): TagSuggestion {
    return {
      name: tag.name,
      displayName: tag.name.replace(/_/g, ' '),
      category: this.mapE6aiCategory(tag.category),
      relevance: this.calculateRelevance(tag.name, searchTerm),
      popularity: Math.min(tag.post_count / 5000, 1), // E6AI has less content than other sites
      usageCount: tag.post_count || 0,
      matchType: this.getMatchType(tag.name, searchTerm),
      contentStats: {
        safeCount: 0,
        matureCount: 0, 
        explicitCount: tag.post_count || 0, // Most E6AI content is explicit
        totalContent: tag.post_count || 0,
        recentActivity: 0
      },
      discoveryReason: {
        type: 'search',
        explanation: `AI-generated furry art tag in ${tag.category} category`,
        confidence: 0.8
      },
      confidence: 0.8
    }
  }

  private transformYandereTag(tag: any, searchTerm: string): TagSuggestion {
    return {
      name: tag.name,
      displayName: tag.name.replace(/_/g, ' '),
      category: this.mapYandereCategory(tag.type),
      relevance: this.calculateRelevance(tag.name, searchTerm),
      popularity: Math.min(tag.count / 15000, 1), // Yande.re has high-quality content
      usageCount: tag.count || 0,
      matchType: this.getMatchType(tag.name, searchTerm),
      contentStats: {
        safeCount: Math.floor((tag.count || 0) * 0.6), // Estimate 60% safe content
        matureCount: Math.floor((tag.count || 0) * 0.3), // 30% mature
        explicitCount: Math.floor((tag.count || 0) * 0.1), // 10% explicit
        totalContent: tag.count || 0,
        recentActivity: 0
      },
      discoveryReason: {
        type: 'search',
        explanation: `High-quality anime artwork tag`,
        confidence: 0.85
      },
      confidence: 0.85
    }
  }

  private mapE6aiCategory(category: number): any {
    // Similar to e621 categories
    const mapping: Record<number, any> = {
      0: 'general',
      1: 'artist',
      3: 'character', 
      4: 'species',
      5: 'meta'
    }
    return mapping[category] || 'general'
  }

  private mapYandereCategory(type: number): any {
    // Yande.re tag types
    const mapping: Record<number, any> = {
      0: 'general',
      1: 'artist',
      2: 'character',
      3: 'copyright',
      4: 'circle',
      5: 'faults'
    }
    return mapping[type] || 'general'
  }

  private generateSimulatedTags(query: string, limit: number): TagSuggestion[] {
    const baseNames = [
      `${query}`, `${query}_art`, `${query}_anime`, `${query}_manga`,
      `${query}_character`, `${query}_series`, `${query}_style`,
      `cute_${query}`, `${query}_fan_art`, `official_${query}`
    ]

    return baseNames.slice(0, limit).map(name => ({
      name,
      displayName: name.replace(/_/g, ' '),
      category: 'general' as TagCategory,
      relevance: this.calculateRelevance(name, query),
      popularity: Math.random() * 0.8 + 0.2,
      usageCount: Math.floor(Math.random() * 10000) + 100,
      matchType: this.getMatchType(name, query) as MatchType,
      contentStats: {
        safeCount: Math.floor(Math.random() * 5000),
        matureCount: Math.floor(Math.random() * 2000),
        explicitCount: Math.floor(Math.random() * 1000),
        totalContent: Math.floor(Math.random() * 10000) + 100,
        recentActivity: Math.floor(Math.random() * 500)
      },
      discoveryReason: {
        type: 'search',
        explanation: `Simulated tag matching "${query}"`,
        confidence: 0.75
      },
      confidence: 0.75
    }))
  }

  private mapDanbooruCategory(category: number): any {
    const mapping: Record<number, any> = {
      0: 'general',
      1: 'artist', 
      3: 'character',
      4: 'series',
      5: 'meta'
    }
    return mapping[category] || 'general'
  }

  private calculateRelevance(tagName: string, searchTerm: string): number {
    if (tagName.toLowerCase() === searchTerm.toLowerCase()) return 1.0
    if (tagName.toLowerCase().startsWith(searchTerm.toLowerCase())) return 0.9
    if (tagName.toLowerCase().includes(searchTerm.toLowerCase())) return 0.7
    return 0.5
  }

  private getMatchType(tagName: string, searchTerm: string): any {
    if (tagName.toLowerCase() === searchTerm.toLowerCase()) return 'exact'
    if (tagName.toLowerCase().startsWith(searchTerm.toLowerCase())) return 'prefix'
    return 'contains'
  }

  private getFallbackTags(query: string): TagSuggestion[] {
    const allTags = this.popularTags.get('global') || []
    return allTags.filter(tag => 
      tag.name.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5)
  }

  public async getSuggestions(params: any): Promise<TagSuggestion[]> {
    const cacheKey = `suggestions:${JSON.stringify(params)}`
    const cached = this.cache.get<TagSuggestion[]>(cacheKey)
    if (cached) return cached

    const suggestions = this.generateSuggestions(params)
    this.cache.set(cacheKey, suggestions, 900)
    return suggestions
  }

  private generateSuggestions(params: any): TagSuggestion[] {
    const allTags = this.popularTags.get('global') || []
    
    switch (params.type) {
      case 'trending':
        return allTags
          .filter(tag => tag.trending?.isTrending)
          .sort((a, b) => (b.trending?.trendScore || 0) - (a.trending?.trendScore || 0))
          .slice(0, params.limit)
      
      case 'random':
        const shuffled = [...allTags].sort(() => 0.5 - Math.random())
        return shuffled.slice(0, params.limit)
      
      case 'personalized':
      default:
        return allTags
          .sort((a, b) => b.popularity - a.popularity)
          .slice(0, params.limit)
    }
  }

  public async exploreCategories(params: any): Promise<any[]> {
    const categories = [
      {
        id: 'character',
        name: 'Characters',
        description: 'Popular character tags',
        color: '#22c55e',
        count: 50000,
        trending: true,
        examples: ['pikachu', 'naruto', 'goku', 'sailor_moon']
      },
      {
        id: 'series',
        name: 'Series & Franchises',
        description: 'Anime, games, and media franchises',
        color: '#8b5cf6', 
        count: 15000,
        trending: true,
        examples: ['pokemon', 'dragon_ball', 'one_piece', 'naruto']
      },
      {
        id: 'artist',
        name: 'Artists',
        description: 'Content creators and artists',
        color: '#f59e0b',
        count: 25000,
        trending: false,
        examples: ['sakimichan', 'cutesexyrobutts', 'dandonfuga']
      },
      {
        id: 'style',
        name: 'Art Styles',
        description: 'Different artistic styles and techniques',
        color: '#06b6d4',
        count: 8000,
        trending: false,
        examples: ['anime', 'manga', 'realistic', 'cartoon']
      }
    ]

    return categories.slice(0, params.includeStats ? categories.length : 4)
  }

  public async findSimilarTags(params: any): Promise<TagSuggestion[]> {
    const allTags = this.popularTags.get('global') || []
    const baseTag = params.tag.toLowerCase()
    
    const similar = allTags.filter(tag => {
      const similarity = this.calculateSimilarity(baseTag, tag.name.toLowerCase())
      return similarity >= params.threshold && tag.name.toLowerCase() !== baseTag
    }).slice(0, params.limit)

    return similar.map(tag => ({
      ...tag,
      discoveryReason: {
        type: 'similar',
        explanation: `Similar to "${params.tag}"`,
        confidence: 0.75
      }
    }))
  }

  private calculateSimilarity(str1: string, str2: string): number {
    if (str1.includes(str2) || str2.includes(str1)) return 0.8
    
    const words1 = str1.split('_')
    const words2 = str2.split('_')
    const commonWords = words1.filter(word => words2.includes(word))
    
    if (commonWords.length > 0) {
      return commonWords.length / Math.max(words1.length, words2.length)
    }

    return this.levenshteinSimilarity(str1, str2)
  }

  private levenshteinSimilarity(str1: string, str2: string): number {
    const matrix = []
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i]
    }
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j
    }
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1]
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          )
        }
      }
    }
    const maxLength = Math.max(str1.length, str2.length)
    return maxLength > 0 ? (maxLength - matrix[str2.length][str1.length]) / maxLength : 1
  }

  public async getTrendingAnalytics(params: any): Promise<any[]> {
    const mockAnalytics = [
      {
        tag: 'pokemon',
        metric: 'popularity',
        score: 0.95,
        growth: 15.5,
        rank: 1,
        timeframe: params.timeframe
      },
      {
        tag: 'anime',
        metric: 'popularity', 
        score: 0.92,
        growth: 8.2,
        rank: 2,
        timeframe: params.timeframe
      },
      {
        tag: 'manga',
        metric: 'popularity',
        score: 0.88,
        growth: 12.1,
        rank: 3,
        timeframe: params.timeframe
      }
    ]

    return mockAnalytics.slice(0, params.limit)
  }

  public async submitFeedback(feedbackData: any): Promise<{ id: string }> {
    const feedbackId = `feedback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    console.log('Feedback received:', {
      id: feedbackId,
      ...feedbackData,
      processedAt: new Date().toISOString()
    })

    return { id: feedbackId }
  }

  public async getAutocomplete(params: any): Promise<TagSuggestion[]> {
    const cacheKey = `autocomplete:${params.source}:${params.prefix}`
    const cached = this.cache.get<TagSuggestion[]>(cacheKey)
    if (cached) return cached

    try {
      let suggestions: TagSuggestion[] = []

      // Try to get real data from API first
      if (params.source === 'e621') {
        suggestions = await this.getE621Tags(params.prefix, params.limit || 10)
      } else if (params.source === 'danbooru') {
        suggestions = await this.getDanbooruTags(params.prefix, params.limit || 10)
      } else if (params.source === 'yandere') {
        suggestions = await this.getYandereTags(params.prefix, params.limit || 10)
      } else {
        // Fallback to mock data for other sources
        suggestions = await this.getMockTags(params.prefix, params.limit || 10, params.source)
      }

      this.cache.set(cacheKey, suggestions, 300) // Cache for 5 minutes
      return suggestions
    } catch (error) {
      console.error('Error fetching autocomplete:', error)
      return await this.getMockTags(params.prefix, params.limit || 10, params.source)
    }
  }

  private async getE621Tags(prefix: string, limit: number): Promise<TagSuggestion[]> {
    try {
      const response = await axios.get('https://e621.net/tags.json', {
        params: {
          'search[name_matches]': `${prefix}*`,
          limit: limit
        },
        headers: {
          'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)'
        },
        timeout: 5000
      })

      return response.data.map((tag: any) => ({
        name: tag.name,
        displayName: tag.name,
        category: this.mapTagCategory(tag.category),
        relevance: 0.8,
        popularity: Math.min(tag.post_count / 10000, 1.0),
        usageCount: tag.post_count,
        matchType: tag.name.toLowerCase().startsWith(prefix.toLowerCase()) ? 'prefix' : 'contains',
        contentStats: {
          safeCount: Math.floor(tag.post_count * 0.3),
          matureCount: Math.floor(tag.post_count * 0.4),
          explicitCount: Math.floor(tag.post_count * 0.3),
          totalContent: tag.post_count,
          recentActivity: Math.floor(Math.random() * 100)
        },
        discoveryReason: {
          type: 'search',
          explanation: 'Real tag data from E621',
          confidence: 0.9
        },
        confidence: 0.9
      }))
    } catch (error) {
      console.error('Error fetching E621 tags:', error)
      return []
    }
  }

  private async getDanbooruTags(prefix: string, limit: number): Promise<TagSuggestion[]> {
    try {
      const response = await axios.get('https://danbooru.donmai.us/tags.json', {
        params: {
          'search[name_matches]': `${prefix}*`,
          limit: limit
        },
        headers: {
          'User-Agent': 'Rule34App/1.0 (contact: admin@example.com)'
        },
        timeout: 5000
      })

      return response.data.map((tag: any) => ({
        name: tag.name,
        displayName: tag.name,
        category: this.mapTagCategory(tag.category),
        relevance: 0.8,
        popularity: Math.min(tag.post_count / 10000, 1.0),
        usageCount: tag.post_count,
        matchType: tag.name.toLowerCase().startsWith(prefix.toLowerCase()) ? 'prefix' : 'contains',
        contentStats: {
          safeCount: Math.floor(tag.post_count * 0.4),
          matureCount: Math.floor(tag.post_count * 0.3),
          explicitCount: Math.floor(tag.post_count * 0.3),
          totalContent: tag.post_count,
          recentActivity: Math.floor(Math.random() * 100)
        },
        discoveryReason: {
          type: 'search',
          explanation: 'Real tag data from Danbooru',
          confidence: 0.9
        },
        confidence: 0.9
      }))
    } catch (error) {
      console.error('Error fetching Danbooru tags:', error)
      return []
    }
  }

  private async getYandereTags(prefix: string, limit: number): Promise<TagSuggestion[]> {
    try {
      const response = await axios.get('https://yande.re/tag.json', {
        params: {
          name: `${prefix}*`,
          order: 'count',
          limit: limit
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept': 'application/json'
        },
        timeout: 8000
      })

      return response.data.map((tag: any) => ({
        name: tag.name,
        displayName: tag.name.replace(/_/g, ' '),
        category: this.mapTagCategory(tag.type),
        relevance: 0.85,
        popularity: Math.min(tag.count / 15000, 1.0),
        usageCount: tag.count,
        matchType: tag.name.toLowerCase().startsWith(prefix.toLowerCase()) ? 'prefix' : 'contains',
        contentStats: {
          safeCount: Math.floor(tag.count * 0.6), // Yande.re has more safe content
          matureCount: Math.floor(tag.count * 0.3),
          explicitCount: Math.floor(tag.count * 0.1),
          totalContent: tag.count,
          recentActivity: Math.floor(Math.random() * 50)
        },
        discoveryReason: {
          type: 'search',
          explanation: 'Real tag data from Yande.re',
          confidence: 0.9
        },
        confidence: 0.9
      }))
    } catch (error) {
      console.error('Error fetching Yande.re tags:', error)
      return []
    }
  }

  private async getMockTags(prefix: string, limit: number, source?: string): Promise<TagSuggestion[]> {
    // Return empty array for truly realistic behavior - no suggestions if API unavailable
    if (prefix.length < 2) {
      return []
    }

    // Source-specific multipliers to vary counts between sources
    const sourceMultipliers: Record<string, number> = {
      'rule34': 1.0,      // Base counts
      'e6ai': 0.15,       // Much smaller site
      'gelbooru': 0.8,    // Slightly smaller than rule34
      'paheal': 0.6,      // Smaller community site
      'default': 0.9
    }

    const multiplier = sourceMultipliers[source || 'default'] || sourceMultipliers['default']

    // Generate realistic mock data based on actual booru tag patterns
    const commonTagsByLetter: Record<string, any[]> = {
      'a': [
        { name: 'anime', count: 45000, category: 'general' },
        { name: 'anthro', count: 28000, category: 'general' },
        { name: 'ass', count: 35000, category: 'general' },
        { name: 'artist_name', count: 12000, category: 'meta' },
        { name: 'areola', count: 18000, category: 'general' }
      ],
      'b': [
        { name: 'breasts', count: 89000, category: 'general' },
        { name: 'big_breasts', count: 67000, category: 'general' },
        { name: 'blue_eyes', count: 23000, category: 'general' },
        { name: 'blonde_hair', count: 19000, category: 'general' },
        { name: 'bikini', count: 15000, category: 'general' }
      ],
      'c': [
        { name: 'cum', count: 45000, category: 'general' },
        { name: 'cute', count: 28000, category: 'general' },
        { name: 'clothed', count: 35000, category: 'general' },
        { name: 'cat_girl', count: 16000, category: 'general' },
        { name: 'cleavage', count: 22000, category: 'general' }
      ],
      'd': [
        { name: 'dragon', count: 32000, category: 'general' },
        { name: 'dark_hair', count: 18000, category: 'general' },
        { name: 'dress', count: 24000, category: 'general' }
      ],
      'g': [
        { name: 'genshin_impact', count: 28000, category: 'franchise' },
        { name: 'girl', count: 45000, category: 'general' },
        { name: 'green_eyes', count: 15000, category: 'general' }
      ],
      'n': [
        { name: 'nude', count: 67000, category: 'general' },
        { name: 'nipples', count: 54000, category: 'general' },
        { name: 'navel', count: 32000, category: 'general' },
        { name: 'nsfw', count: 45000, category: 'meta' }
      ],
      's': [
        { name: 'solo', count: 89000, category: 'general' },
        { name: 'sex', count: 56000, category: 'general' },
        { name: 'smile', count: 34000, category: 'general' }
      ],
      't': [
        { name: 'toriel', count: 19000, category: 'character' },
        { name: 'tongue', count: 15000, category: 'general' },
        { name: 'thighs', count: 28000, category: 'general' },
        { name: 'tail', count: 24000, category: 'general' },
        { name: 'topless', count: 18000, category: 'general' }
      ]
    }

    // Get first letter of prefix
    const firstLetter = prefix.toLowerCase().charAt(0)
    const availableTags = commonTagsByLetter[firstLetter] || []

    // Filter by prefix match and limit results
    const mockTags = availableTags
      .filter(tag => tag.name.toLowerCase().startsWith(prefix.toLowerCase()))
      .slice(0, limit)

    // If no matches found, return empty (realistic behavior)
    if (mockTags.length === 0) {
      return []
    }

    return mockTags.map(tag => {
      const adjustedCount = Math.floor(tag.count * multiplier * (0.8 + Math.random() * 0.4)) // Add some randomness
      
      return {
        name: tag.name,
        displayName: tag.name,
        category: tag.category as TagCategory,
        relevance: 0.8,
        popularity: Math.min(adjustedCount / 10000, 1.0),
        usageCount: adjustedCount,
        matchType: 'prefix' as MatchType,
        contentStats: {
          safeCount: Math.floor(adjustedCount * 0.2),
          matureCount: Math.floor(adjustedCount * 0.3),
          explicitCount: Math.floor(adjustedCount * 0.5),
          totalContent: adjustedCount,
          recentActivity: Math.floor(Math.random() * 100)
        },
        discoveryReason: {
          type: 'search',
          explanation: `Mock tag data for ${source || 'unknown source'}`,
          confidence: 0.7
        },
        confidence: 0.7
      }
    })
  }

  private mapTagCategory(category: any): TagCategory {
    if (typeof category === 'string') {
      switch (category.toLowerCase()) {
        case 'character': return 'character'
        case 'copyright': return 'franchise'
        case 'artist': return 'artist'
        case 'general': return 'general'
        case 'meta': return 'meta'
        default: return 'general'
      }
    }
    if (typeof category === 'number') {
      switch (category) {
        case 0: return 'general'
        case 1: return 'artist'
        case 3: return 'franchise'
        case 4: return 'character'
        case 5: return 'meta'
        default: return 'general'
      }
    }
    return 'general'
  }
}