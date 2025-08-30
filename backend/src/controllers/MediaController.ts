// MediaController - Rule-34 App Backend  
// Creative naming: Handles individual media content and metadata

import { Request, Response } from 'express'
import { MediaService } from '../services/MediaService'
import { ApiResponse } from '../types/ApiResponse'
import { ContentItem } from '../types/ContentItem'
import { MediaMetadata } from '../types/MediaMetadata'
import { Icons } from '../utils/icons'

export class MediaController {
  private mediaService: MediaService

  constructor() {
    this.mediaService = new MediaService()
  }

  /**
   * Get media showcase - detailed view of content item
   * Creative naming: "showcase" instead of "getById"
   */
  public getShowcase = async (req: Request, res: Response): Promise<void> => {
    try {
      const mediaId = parseInt(req.params.id)

      if (!mediaId || mediaId <= 0) {
        res.status(400).json({
          success: false,
          error: '[MEDIA] Invalid media ID for showcase display.'
        } as ApiResponse<null>)
      }

      const mediaItem = await this.mediaService.getShowcase(mediaId)

      if (!mediaItem) {
        res.status(404).json({
          success: false,
          error: '[MEDIA] Content not found in gallery.'
        } as ApiResponse<null>)
      }

      res.json({
        success: true,
        data: mediaItem,
        meta: {
          showcase_mode: true,
          media_id: mediaId,
          view_count: mediaItem.views || 0,
          displayed_at: new Date().toISOString()
        }
      } as ApiResponse<ContentItem>)

    } catch (error) {
      console.error('Error displaying media showcase:', error)
      res.status(500).json({
        success: false,
        error: '[MEDIA] Showcase service error.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Get media variants - different resolutions/formats
   * Creative approach to media format management
   */
  public getVariants = async (req: Request, res: Response) => {
    try {
      const mediaId = parseInt(req.params.id)
      const {
        format,
        quality = 'optimal',
        size
      } = req.query

      const variants = await this.mediaService.getVariants({
        mediaId,
        format: format as 'webp' | 'jpg' | 'png' | 'gif' | undefined,
        quality: quality as 'thumbnail' | 'preview' | 'optimal' | 'original',
        size: size as string | undefined
      })

      res.json({
        success: true,
        data: variants,
        meta: {
          media_id: mediaId,
          available_formats: variants.length,
          optimization_engine: 'smart_compress',
          processed_at: new Date().toISOString()
        }
      } as ApiResponse<MediaMetadata[]>)

    } catch (error) {
      console.error('Error getting media variants:', error)
      res.status(500).json({
        success: false,
        error: '[MEDIA] Media transformation service unavailable.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Download media with tracking
   * Responsible download management
   */
  public downloadMedia = async (req: Request, res: Response): Promise<void> => {
    try {
      const mediaId = parseInt(req.params.id)
      const {
        quality = 'original',
        track_download = true
      } = req.query

      const downloadInfo = await this.mediaService.prepareDownload({
        mediaId,
        quality: quality as 'thumbnail' | 'preview' | 'optimal' | 'original',
        trackDownload: track_download === 'true'
      })

      if (!downloadInfo) {
        res.status(404).json({
          success: false,
          error: '[MEDIA] Download package not found.'
        } as ApiResponse<null>)
      }

      res.json({
        success: true,
        data: downloadInfo,
        meta: {
          download_ready: true,
          quality_selected: quality,
          estimated_size: downloadInfo.fileSize,
          download_expires: downloadInfo.expiresAt,
          courtesy_notice: 'Please respect content creators and usage rights.'
        }
      } as ApiResponse<any>)

    } catch (error) {
      console.error('Error preparing download:', error)
      res.status(500).json({
        success: false,
        error: '[DOWN] Download service temporarily unavailable.'
      } as ApiResponse<null>)
    }
  }


  /**
   * Report content issues
   * Community moderation system
   */
  public reportContent = async (req: Request, res: Response) => {
    try {
      const mediaId = parseInt(req.params.id)
      const reportData = req.body

      const reportResult = await this.mediaService.reportContent({
        mediaId,
        ...reportData,
        reportedAt: new Date().toISOString()
      })

      res.json({
        success: true,
        data: { report_id: reportResult.id },
        meta: {
          media_id: mediaId,
          report_status: 'submitted',
          moderation_queue: 'priority_review',
          thank_you: 'Thank you for helping keep our community safe.'
        }
      } as ApiResponse<{ report_id: string }>)

    } catch (error) {
      console.error('Error reporting content:', error)
      res.status(500).json({
        success: false,
        error: '[REPORT] Content reporting system offline.'
      } as ApiResponse<null>)
    }
  }

  /**
   * Add media to favorites/collections
   * Personal curation system
   */
  public addToCollection = async (req: Request, res: Response) => {
    try {
      const mediaId = parseInt(req.params.id)
      const {
        collection_id,
        user_id,
        tags: personalTags
      } = req.body

      const result = await this.mediaService.addToCollection({
        mediaId,
        collectionId: collection_id,
        userId: user_id,
        personalTags: personalTags || []
      })

      res.json({
        success: true,
        data: result,
        meta: {
          media_id: mediaId,
          collection_updated: true,
          personal_curation: 'enhanced',
          curator_level: 'Expert'
        }
      } as ApiResponse<any>)

    } catch (error) {
      console.error('Error adding to collection:', error)
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection service temporarily unavailable.'
      } as ApiResponse<null>)
    }
  }
}