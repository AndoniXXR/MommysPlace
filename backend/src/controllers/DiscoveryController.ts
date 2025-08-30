// DiscoveryController - Rule-34 App Backend
// Creative naming: Handles content discovery and tag exploration

import { Request, Response } from 'express'
import { DiscoveryService } from '../services/DiscoveryService'
import { ApiResponse } from '../types/ApiResponse'
import { TagSuggestion } from '../types/TagSuggestion'
import { ContentCategory } from '../types/ContentCategory'
import { TrendingAnalytics } from '../types/TrendingAnalytics'
import { Icons } from '../utils/icons'

export class DiscoveryController {
  private discoveryService: DiscoveryService

  constructor() {
    this.discoveryService = new DiscoveryService()
  }

  /**
   * Search tags with intelligent suggestions
   * Creative approach to tag discovery
   */
  public searchTags = async (req: Request, res: Response) => {
    try {
      const {
        q: query,
        source,
        sort = 'relevance',
        limit = 10,
        category
      } = req.query

      const tagSuggestions = await this.discoveryService.searchTags({
        query: query as string,
        source: source as string | undefined,
        sort: sort as 'relevance' | 'popularity' | 'alphabetical' | 'recent',
        limit: parseInt(limit as string),
        category: category as 'character' | 'series' | 'artist' | 'style' | 'general' | 'meta' | undefined
      })

      res.json({
        success: true,
        data: tagSuggestions,
        meta: {
          query,
          total_found: tagSuggestions.length,
          search_strategy: 'intelligent_discovery',
          processed_at: new Date().toISOString()
        }
      } as ApiResponse<TagSuggestion[]>)

    } catch (error) {
      console.error('Error in tag discovery:', error)
      res.status(500).json({
        success: false,
        error: '[SEARCH] Tag discovery service temporarily unavailable. Please try again.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Get smart suggestions based on context
   * Personalized discovery experience
   */
  public getSuggestions = async (req: Request, res: Response) => {
    try {
      const source = req.params.source as string
      const {
        type = 'trending',
        context,
        limit = 15
      } = req.query

      const suggestions = await this.discoveryService.getSuggestions({
        source,
        type: type as 'trending' | 'personalized' | 'random' | 'similar',
        context: context as string | undefined,
        limit: parseInt(limit as string)
      })

      res.json({
        success: true,
        data: suggestions,
        meta: {
          source,
          suggestion_type: type,
          context_aware: !!context,
          discovery_engine: 'standard',
          generated_at: new Date().toISOString()
        }
      } as ApiResponse<TagSuggestion[]>)

    } catch (error) {
      console.error('Error generating suggestions:', error)
      res.status(500).json({
        success: false,
        error: '[DISCOVERY] Suggestion service error. Please try again.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Explore content categories and themes
   * Deep content categorization
   */
  public exploreCategories = async (req: Request, res: Response) => {
    try {
      const {
        source,
        depth = 'medium',
        include_stats = false
      } = req.query

      const categories = await this.discoveryService.exploreCategories({
        source: source as string | undefined,
        depth: depth as 'shallow' | 'medium' | 'deep',
        includeStats: include_stats === 'true'
      })

      res.json({
        success: true,
        data: categories,
        meta: {
          exploration_depth: depth,
          includes_statistics: include_stats,
          category_count: categories.length,
          explorer_mode: 'comprehensive',
          mapped_at: new Date().toISOString()
        }
      } as ApiResponse<ContentCategory[]>)

    } catch (error) {
      console.error('Error exploring categories:', error)
      res.status(500).json({
        success: false,
        error: '[FOLDER] Category exploration service unavailable.'
      } as ApiResponse<null>)
    }
  }




  /**
   * Advanced autocomplete with context awareness
   * Smart completion predictions
   */
  public getAutocomplete = async (req: Request, res: Response) => {
    try {
      const source = req.params.source as string
      const {
        prefix,
        context_tags,
        limit = 10
      } = req.query

      const completions = await this.discoveryService.getAutocomplete({
        source,
        prefix: prefix as string,
        contextTags: context_tags as string | undefined,
        limit: parseInt(limit as string)
      })

      res.json({
        success: true,
        data: completions,
        meta: {
          source,
          prefix_length: (prefix as string).length,
          context_aware: !!context_tags,
          prediction_engine: 'standard',
          response_time: 'optimized',
          generated_at: new Date().toISOString()
        }
      } as ApiResponse<TagSuggestion[]>)

    } catch (error) {
      console.error('Error in autocomplete:', error)
      res.status(500).json({
        success: false,
        error: '[SEARCH] Autocomplete service temporarily unavailable.'
      } as ApiResponse<null>)
    }
  }
}