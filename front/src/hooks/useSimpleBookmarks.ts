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

  // Helper function to detect API maintenance/failure and timeout errors
  const getDetailedErrorMessage = useCallback((error: any, response?: Response): string => {
    // Check for timeout errors
    if (error.name === 'AbortError' || error.message?.includes('timeout')) {
      return 'Connection timeout. Please check your internet connection and try again.'
    }
    
    // Check for network errors
    if (error.message?.includes('fetch') || error.message?.includes('NetworkError')) {
      return 'Network connection failed. Please check your internet connection.'
    }
    
    // Check for API maintenance/failure based on response status
    if (response) {
      const status = response.status
      switch (status) {
        case 502:
          return 'Service temporarily unavailable (Bad Gateway). The API might be under maintenance.'
        case 503:
          return 'Service temporarily unavailable. The API is currently under maintenance.'
        case 504:
          return 'Service timeout (Gateway Timeout). The API is experiencing heavy load or maintenance.'
        case 520:
        case 521:
        case 522:
        case 523:
        case 524:
          return 'Server connection error. The API service might be temporarily down.'
        case 500:
          return 'Internal server error. The API service is experiencing issues.'
        default:
          if (status >= 500) {
            return `Server error (${status}). The API service might be experiencing issues.`
          }
          break
      }
    }
    
    // Default to original error message
    return error instanceof Error ? error.message : 'Unknown error'
  }, [])

  // Load all bookmarks for a user
  const loadBookmarks = useCallback(async (userId: string) => {
    setLoading(true)
    setError(null)

    // Create timeout controller
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    try {
      const token = getAuthToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(`${BASE_URL}/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const detailedError = getDetailedErrorMessage(new Error(`HTTP ${response.status}`), response)
        throw new Error(detailedError)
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
      clearTimeout(timeoutId)
      const errorMessage = getDetailedErrorMessage(err)
      setError(errorMessage)
      console.error('Error loading bookmarks:', err)
    } finally {
      setLoading(false)
    }
  }, [getAuthToken, getDetailedErrorMessage])

  // Add a new bookmark
  const addBookmark = useCallback(async (
    userId: string, 
    postId: string, 
    sourceApi: string, 
    postData: any
  ): Promise<boolean> => {
    // Create timeout controller
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000) // 8 second timeout
    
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
        }),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)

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
      clearTimeout(timeoutId)
      const errorMessage = getDetailedErrorMessage(err)
      console.error('Error adding bookmark:', errorMessage, err)
      return false
    }
  }, [getAuthToken, getDetailedErrorMessage])

  // Remove a bookmark
  const removeBookmark = useCallback(async (
    userId: string, 
    postId: string, 
    sourceApi: string
  ): Promise<boolean> => {
    // Create timeout controller
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 8000) // 8 second timeout
    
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
        },
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)

      if (response.ok) {
        // Optimistic update - remove from local state immediately
        setBookmarks(prev => prev.filter(
          bookmark => !(bookmark.postId === postId && bookmark.sourceApi === sourceApi)
        ))
        return true
      }

      return false
    } catch (err) {
      clearTimeout(timeoutId)
      const errorMessage = getDetailedErrorMessage(err)
      console.error('Error removing bookmark:', errorMessage, err)
      return false
    }
  }, [getAuthToken, getDetailedErrorMessage])

  // Check if a post is bookmarked
  const checkBookmark = useCallback(async (
    userId: string, 
    postId: string, 
    sourceApi: string
  ): Promise<boolean> => {
    // Create timeout controller
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout for checks
    
    try {
      const token = getAuthToken()
      if (!token) return false

      const response = await fetch(`${BASE_URL}/${userId}/check/${postId}/${sourceApi}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        return data.success && data.data?.isBookmarked
      }

      return false
    } catch (err) {
      clearTimeout(timeoutId)
      const errorMessage = getDetailedErrorMessage(err)
      console.error('Error checking bookmark:', errorMessage, err)
      return false
    }
  }, [getAuthToken, getDetailedErrorMessage])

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
