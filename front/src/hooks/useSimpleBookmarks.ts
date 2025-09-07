import { useState, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'

interface SimpleBookmark {
  id: string
  userId: string
  postId: string
  sourceApi: string
  postData: any
  createdAt: string
  addedAt: string
  tags?: {
    general: string[]
    artist: string[]
    character: string[]
    copyright: string[]
    species: string[]
    meta: string[]
  }
}

interface UseSimpleBookmarksReturn {
  bookmarks: SimpleBookmark[]
  loading: boolean
  error: string | null
  addBookmark: (userId: string, postId: string, sourceApi: string, postData: any) => Promise<boolean>
  removeBookmark: (userId: string, postId: string, sourceApi: string) => Promise<boolean>
  loadBookmarks: (userId: string) => Promise<void>
  checkBookmark: (userId: string, postId: string, sourceApi: string) => Promise<boolean>
  refreshBookmarks: (userId: string) => Promise<void>
}

export const useSimpleBookmarks = (): UseSimpleBookmarksReturn => {
  const [bookmarks, setBookmarks] = useState<SimpleBookmark[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { tokens } = useAuth()

  const BASE_URL = 'http://localhost:8081/api/bookmarks'

  // Helper function to parse tags from backend
  const parseTagsFromBackend = useCallback((bookmark: any) => {
    const tags: {
      general: string[]
      artist: string[]
      character: string[]
      copyright: string[]
      species: string[]
      meta: string[]
    } = {
      general: [],
      artist: [],
      character: [],
      copyright: [],
      species: [],
      meta: []
    }

    try {
      // Helper to safely parse tag data
      const parseTagData = (tagData: any): string[] => {
        if (!tagData) return []
        
        if (Array.isArray(tagData)) {
          return tagData
        }
        
        if (typeof tagData === 'string') {
          try {
            // Try to parse as JSON first
            const parsed = JSON.parse(tagData)
            return Array.isArray(parsed) ? parsed : []
          } catch {
            // If JSON parsing fails, try comma-separated or space-separated
            if (tagData.includes(',')) {
              return tagData.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
            } else if (tagData.includes(' ')) {
              return tagData.split(' ').map(tag => tag.trim()).filter(tag => tag !== '')
            } else {
              return tagData.trim() ? [tagData.trim()] : []
            }
          }
        }
        
        return []
      }

      // Parse each category
      if (bookmark.tags) {
        tags.general = parseTagData(bookmark.tags.general || bookmark.tags.tags_general)
        tags.artist = parseTagData(bookmark.tags.artist || bookmark.tags.tags_artist)
        tags.character = parseTagData(bookmark.tags.character || bookmark.tags.tags_character)
        tags.copyright = parseTagData(bookmark.tags.copyright || bookmark.tags.tags_copyright)
        tags.species = parseTagData(bookmark.tags.species || bookmark.tags.tags_species)
        tags.meta = parseTagData(bookmark.tags.meta || bookmark.tags.tags_meta)
      }

      // Also try direct properties
      if (bookmark.tags_general) tags.general = parseTagData(bookmark.tags_general)
      if (bookmark.tags_artist) tags.artist = parseTagData(bookmark.tags_artist)
      if (bookmark.tags_character) tags.character = parseTagData(bookmark.tags_character)
      if (bookmark.tags_copyright) tags.copyright = parseTagData(bookmark.tags_copyright)
      if (bookmark.tags_species) tags.species = parseTagData(bookmark.tags_species)
      if (bookmark.tags_meta) tags.meta = parseTagData(bookmark.tags_meta)

    } catch (error) {
      console.error('Error parsing tags:', error)
    }

    return tags
  }, [])

  // Get auth token
  const getAuthToken = useCallback(() => {
    // First try to get token from auth context
    if (tokens?.accessToken) {
      return tokens.accessToken
    }
    
    // Fallback to localStorage
    const authTokens = localStorage.getItem('auth_tokens')
    if (!authTokens) return null
    
    try {
      const tokens = JSON.parse(authTokens)
      return tokens.accessToken
    } catch {
      return null
    }
  }, [tokens])

  // Load all bookmarks for a user
  const loadBookmarks = useCallback(async (userId: string) => {
    setLoading(true)
    setError(null)

    try {
      const token = getAuthToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(`${BASE_URL}/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to load bookmarks: ${response.status}`)
      }

      const data = await response.json()
      if (data.success) {
        // Map backend data to frontend format
        const mappedBookmarks = (data.data || []).map((bookmark: any) => ({
          id: bookmark.id.toString(),
          userId: userId,
          postId: bookmark.postId,
          sourceApi: bookmark.sourceApi,
          postData: bookmark.postData,
          createdAt: bookmark.addedAt, // Map addedAt to createdAt for consistency
          addedAt: bookmark.addedAt,
          tags: parseTagsFromBackend(bookmark) // Use our parsing function
        }))
        setBookmarks(mappedBookmarks)
      } else {
        throw new Error(data.message || 'Failed to load bookmarks')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      console.error('Error loading bookmarks:', err)
    } finally {
      setLoading(false)
    }
  }, [getAuthToken])

  // Add a new bookmark
  const addBookmark = useCallback(async (
    userId: string, 
    postId: string, 
    sourceApi: string, 
    postData: any
  ): Promise<boolean> => {
    try {
      const token = getAuthToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          postId,
          sourceApi,
          postData
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Create a properly formatted bookmark for the frontend
          const newBookmark: SimpleBookmark = {
            id: Date.now().toString(), // Temporary ID until we reload
            userId,
            postId,
            sourceApi,
            postData,
            createdAt: new Date().toISOString(),
            addedAt: new Date().toISOString()
          }
          // Optimistic update - add to local state immediately
          setBookmarks(prev => [newBookmark, ...prev])
          return true
        }
      } else if (response.status === 409) {
        // Bookmark already exists
        console.log('Bookmark already exists')
        return false
      }

      return false
    } catch (err) {
      console.error('Error adding bookmark:', err)
      return false
    }
  }, [getAuthToken])

  // Remove a bookmark
  const removeBookmark = useCallback(async (
    userId: string, 
    postId: string, 
    sourceApi: string
  ): Promise<boolean> => {
    try {
      const token = getAuthToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(`${BASE_URL}/${userId}/${postId}/${sourceApi}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        // Optimistic update - remove from local state immediately
        setBookmarks(prev => prev.filter(
          bookmark => !(bookmark.postId === postId && bookmark.sourceApi === sourceApi)
        ))
        return true
      }

      return false
    } catch (err) {
      console.error('Error removing bookmark:', err)
      return false
    }
  }, [getAuthToken])

  // Check if a post is bookmarked
  const checkBookmark = useCallback(async (
    userId: string, 
    postId: string, 
    sourceApi: string
  ): Promise<boolean> => {
    try {
      const token = getAuthToken()
      if (!token) return false

      const response = await fetch(`${BASE_URL}/${userId}/check/${postId}/${sourceApi}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        return data.success && data.data?.isBookmarked
      }

      return false
    } catch (err) {
      console.error('Error checking bookmark:', err)
      return false
    }
  }, [getAuthToken])

  // Refresh bookmarks (alias for loadBookmarks)
  const refreshBookmarks = useCallback(async (userId: string) => {
    await loadBookmarks(userId)
  }, [loadBookmarks])

  return {
    bookmarks,
    loading,
    error,
    addBookmark,
    removeBookmark,
    loadBookmarks,
    checkBookmark,
    refreshBookmarks
  }
}
