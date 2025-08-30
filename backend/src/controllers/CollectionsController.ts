import { Request, Response } from 'express'
import { ApiResponse } from '../types/ApiResponse'
import { Icons } from '../utils/icons'

interface Collection {
  id: string
  name: string
  description?: string
  userId: string
  items: CollectionItem[]
  isPublic: boolean
  createdAt: string
  updatedAt: string
  stats: {
    itemCount: number
    totalViews: number
    lastAccessed?: string
  }
}

interface CollectionItem {
  id: string
  mediaId: number
  addedAt: string
  personalTags: string[]
  notes?: string
  position: number
}

export class CollectionsController {
  private collections: Map<string, Collection>

  constructor() {
    this.collections = new Map()
    this.initializeSampleData()
  }

  private initializeSampleData() {
    const sampleCollection: Collection = {
      id: 'col_sample_123',
      name: 'Favorites',
      description: 'My favorite artworks',
      userId: 'user_123',
      items: [
        {
          id: 'item_1',
          mediaId: 12345,
          addedAt: new Date().toISOString(),
          personalTags: ['favorite', 'pokemon'],
          position: 0
        },
        {
          id: 'item_2', 
          mediaId: 67890,
          addedAt: new Date().toISOString(),
          personalTags: ['anime', 'character'],
          position: 1
        }
      ],
      isPublic: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stats: {
        itemCount: 2,
        totalViews: 150,
        lastAccessed: new Date().toISOString()
      }
    }

    this.collections.set(sampleCollection.id, sampleCollection)
  }

  public getUserCollections = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.params.userId
      const limit = parseInt(req.query.limit as string) || 20

      const userCollections = Array.from(this.collections.values())
        .filter(collection => collection.userId === userId)
        .slice(0, limit)
        .map(collection => ({
          ...collection,
          items: collection.items.slice(0, 5)
        }))

      res.json({
        success: true,
        data: userCollections,
        pagination: {
          page: 1,
          limit,
          total: userCollections.length,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
          startIndex: 0,
          endIndex: userCollections.length - 1,
          firstPage: 1,
          lastPage: 1
        },
        meta: {
          userId,
          totalCollections: userCollections.length,
          curatorLevel: 'Gallery Curator'
        }
      } as ApiResponse<Collection[]>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection library temporarily offline.'
      } as ApiResponse<null>)
    }
  }

  public createCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, userId, description, isPublic = false } = req.body

      const newCollection: Collection = {
        id: `col_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name,
        description,
        userId,
        items: [],
        isPublic,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        stats: {
          itemCount: 0,
          totalViews: 0
        }
      }

      this.collections.set(newCollection.id, newCollection)

      res.status(201).json({
        success: true,
        data: newCollection,
        meta: {
          collectionCreated: true,
          curatorBadge: 'Collection Creator',
          nextSteps: ['Add your favorite artworks', 'Organize with personal tags', 'Share with the community']
        }
      } as ApiResponse<Collection>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection creation service error.'
      } as ApiResponse<null>)
    }
  }

  public getCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      const collection = this.collections.get(collectionId)

      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found in archives.'
        } as ApiResponse<null>)
      }

      if (collection.stats) {
        collection.stats.totalViews = (collection.stats.totalViews || 0) + 1
        collection.stats.lastAccessed = new Date().toISOString()
      }

      res.json({
        success: true,
        data: collection,
        meta: {
          collectionId,
          isOwner: false,
          canEdit: false,
          socialSharing: collection.isPublic,
          engagement: 'View count updated'
        }
      } as ApiResponse<Collection>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection viewer service error.'
      } as ApiResponse<null>)
    }
  }

  public updateCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      const collection = this.collections.get(collectionId)

      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found for editing.'
        } as ApiResponse<null>)
      }

      const updates = req.body
      const updatedCollection = {
        ...collection,
        ...updates,
        updatedAt: new Date().toISOString()
      }

      this.collections.set(collectionId, updatedCollection)

      res.json({
        success: true,
        data: updatedCollection,
        meta: {
          collectionUpdated: true,
          changesApplied: Object.keys(updates),
          editorBadge: 'Collection Editor'
        }
      } as ApiResponse<Collection>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection editor temporarily unavailable.'
      } as ApiResponse<null>)
    }
  }

  public deleteCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      const collection = this.collections.get(collectionId)

      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found for deletion.'
        } as ApiResponse<null>)
      }

      this.collections.delete(collectionId)

      res.json({
        success: true,
        data: null,
        meta: {
          collectionDeleted: true,
          itemsRemoved: collection.stats.itemCount,
          farewell: 'Collection successfully archived'
        }
      } as ApiResponse<null>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[DEL] Collection removal service offline.'
      } as ApiResponse<null>)
    }
  }

  public addToCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      const { mediaId, personalTags = [], notes = '' } = req.body

      const collection = this.collections.get(collectionId)
      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found.'
        } as ApiResponse<null>)
      }

      const existingItem = collection.items.find(item => item.mediaId === mediaId)
      if (existingItem) {
        res.status(409).json({
          success: false,
          error: '[FOLDER] Artwork already exists in collection.'
        } as ApiResponse<null>)
      }

      const newItem: CollectionItem = {
        id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        mediaId,
        addedAt: new Date().toISOString(),
        personalTags,
        notes,
        position: collection.items.length
      }

      collection.items.push(newItem)
      collection.stats.itemCount = collection.items.length
      collection.updatedAt = new Date().toISOString()

      this.collections.set(collectionId, collection)

      res.status(201).json({
        success: true,
        data: newItem,
        meta: {
          itemAdded: true,
          collectionSize: collection.items.length,
          curatorAchievement: 'Art Collector'
        }
      } as ApiResponse<CollectionItem>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[FOLDER] Collection organizer service error.'
      } as ApiResponse<null>)
    }
  }

  public removeFromCollection = async (req: Request, res: Response): Promise<void> => {
    try {
      const collectionId = req.params.id
      const mediaId = parseInt(req.params.mediaId)

      const collection = this.collections.get(collectionId)
      if (!collection) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Collection not found.'
        } as ApiResponse<null>)
      }

      const itemIndex = collection.items.findIndex(item => item.mediaId === mediaId)
      if (itemIndex === -1) {
        res.status(404).json({
          success: false,
          error: '[FOLDER] Item not found in collection.'
        } as ApiResponse<null>)
      }

      collection.items.splice(itemIndex, 1)
      
      collection.items.forEach((item, index) => {
        item.position = index
      })

      collection.stats.itemCount = collection.items.length
      collection.updatedAt = new Date().toISOString()

      this.collections.set(collectionId, collection)

      res.json({
        success: true,
        data: null,
        meta: {
          itemRemoved: true,
          collectionSize: collection.items.length,
          organizationTip: 'Collection reorganized automatically'
        }
      } as ApiResponse<null>)

    } catch (error) {
      res.status(500).json({
        success: false,
        error: '[DEL] Collection item removal failed.'
      } as ApiResponse<null>)
    }
  }
}