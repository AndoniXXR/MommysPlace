'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/AppLayout'
import { useAuth } from '@/contexts/AuthContext'
import { useSimpleBookmarks } from '@/hooks/useSimpleBookmarks'

interface DisplayBookmark {
  id: string
  postId: string
  title: string
  thumbnailUrl: string
  source: string
  tags: string[]
  rating: string
  addedAt: string
  originalData: any
}

export default function Bookmarks() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [displayBookmarks, setDisplayBookmarks] = useState<DisplayBookmark[]>([])
  const [authChecked, setAuthChecked] = useState(false)
  const { user, isAuthenticated } = useAuth()
  const { bookmarks, loading, error, loadBookmarks, removeBookmark } = useSimpleBookmarks()
  const router = useRouter()

  // Load user bookmarks when component mounts
  useEffect(() => {
    console.log('🔖 Bookmarks useEffect triggered')
    console.log('🔖 isAuthenticated:', isAuthenticated)
    console.log('🔖 user:', user)
    
    const initializeBookmarks = async () => {
      if (!isAuthenticated || !user) {
        console.log('🔖 Not authenticated or no user, skipping bookmark load')
        setAuthChecked(true)
        return
      }
      
      console.log('🔖 [FRONTEND] Starting bookmark load for user ID:', user.id)
      setAuthChecked(true)

      try {
        await loadBookmarks(user.id)
      } catch (err) {
        console.error('Error loading bookmarks:', err)
      }
    }

    initializeBookmarks()
        }

        const tokens = JSON.parse(authTokens)
        const token = tokens.accessToken
        
        if (!token) {
          console.error('No access token found in auth_tokens')
          setLoading(false)
          return
        }

        console.log('Making request to:', `http://localhost:8081/api/collections/user/${user.id}`)
        console.log('User ID:', user.id)
        console.log('Token exists:', !!token)

        const response = await fetch(`http://localhost:8081/api/collections/user/${user.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        console.log('Response status:', response.status)

        if (response.ok) {
          const data = await response.json()
          console.log('🔍 [FRONTEND] Full API response:', data)
          console.log('🔍 [FRONTEND] Response success:', data.success)
          console.log('🔍 [FRONTEND] Response data length:', data.data?.length)
          
          if (data.success && data.data) {
            console.log('🔍 [FRONTEND] All collections:', data.data.map((c: any) => ({ 
              name: c.name, 
              id: c.id, 
              itemCount: c.itemCount,
              actualItemsLength: c.items?.length || 0
            })))
            
            // Find ALL "Bookmarks" collections and combine their items
            const bookmarksCollections = data.data.filter((collection: any) => collection.name === 'Bookmarks')
            console.log('🔍 [FRONTEND] Filtered Bookmarks collections:', bookmarksCollections)
            
            if (bookmarksCollections.length > 0) {
              // Combine all items from all "Bookmarks" collections
              const allBookmarks = bookmarksCollections.flatMap((collection: any) => {
                console.log('🔍 [FRONTEND] Processing collection:', collection.name, 'ID:', collection.id)
                console.log('🔍 [FRONTEND] Collection items:', collection.items?.length || 0, 'items')
                if (collection.items && collection.items.length > 0) {
                  console.log('🔍 [FRONTEND] First item in collection:', collection.items[0])
                }
                return collection.items || []
              })
              console.log('🔍 [FRONTEND] Final combined bookmarks:', allBookmarks.length, 'items')
              console.log('🔍 [FRONTEND] All bookmark items details:', allBookmarks.map((b: any) => ({
                id: b.id,
                originalPostId: b.originalPostId,
                sourceApi: b.sourceApi,
                position: b.position
              })))
              setBookmarks(allBookmarks)
            } else {
              console.log('🔍 [FRONTEND] No Bookmarks collections found')
              setBookmarks([])
            }
          } else {
            console.log('🔍 [FRONTEND] API response not successful or no data')
          }
        } else if (response.status === 401) {
          // Token expired, try to refresh it
          console.log('Token expired, attempting to refresh...')
          const refreshToken = tokens.refreshToken
          
          if (refreshToken) {
            try {
              const refreshResponse = await fetch('http://localhost:8081/api/auth/refresh', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${refreshToken}`
                }
              })

              if (refreshResponse.ok) {
                const refreshData = await refreshResponse.json()
                if (refreshData.success && refreshData.data?.tokens) {
                  // Update tokens
                  localStorage.setItem('auth_tokens', JSON.stringify(refreshData.data.tokens))
                  
                  // Retry the original request
                  console.log('Token refreshed, retrying request...')
                  const retryResponse = await fetch(`http://localhost:8081/api/collections/user/${user.id}`, {
                    headers: {
                      'Authorization': `Bearer ${refreshData.data.tokens.accessToken}`,
                      'Content-Type': 'application/json'
                    }
                  })

                  if (retryResponse.ok) {
                    const retryData = await retryResponse.json()
                    if (retryData.success && retryData.data) {
                      // Find ALL "Bookmarks" collections and combine their items
                      const bookmarksCollections = retryData.data.filter((collection: any) => collection.name === 'Bookmarks')
                      if (bookmarksCollections.length > 0) {
                        // Combine all items from all "Bookmarks" collections
                        const allBookmarks = bookmarksCollections.flatMap((collection: any) => collection.items || [])
                        console.log('Found', bookmarksCollections.length, 'Bookmarks collections with total', allBookmarks.length, 'items (after refresh)')
                        setBookmarks(allBookmarks)
                      } else {
                        console.log('No Bookmarks collections found (after refresh)')
                        setBookmarks([])
                      }
                    }
                    return
                  }
                }
              }
            } catch (refreshError) {
              console.error('Error refreshing token:', refreshError)
            }
          }
          
          // If refresh failed or no refresh token, clear all tokens
          console.error('Token refresh failed, clearing all tokens')
          localStorage.removeItem('auth_tokens')
          localStorage.removeItem('auth_user')
        } else {
          console.error('API error:', response.status, await response.text())
        }
      } catch (error) {
        console.error('Error loading bookmarks:', error)
      } finally {
        setLoading(false)
      }
    }

    loadBookmarks()
  }, [isAuthenticated, user])

  // Not authenticated state - only show after auth check is complete
  if (authChecked && !isAuthenticated) {
    return (
      <AppLayout isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}>
        <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="bg-dark-card border border-dark-hover rounded-lg p-12 max-w-md mx-auto text-center">
              <div className="mb-8">
                <svg className="w-20 h-20 mx-auto text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              
              <h1 className="text-2xl font-semibold mb-4 text-text-primary">
                Access Your Bookmarks
              </h1>
              
              <p className="text-text-secondary mb-8">
                You need to sign in to view your saved bookmarks and access your personal collection.
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/?login=true')}
                  className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  Sign In
                </button>
                
                <button
                  onClick={() => router.push('/?register=true')}
                  className="w-full bg-transparent border border-dark-hover hover:bg-dark-hover text-text-primary font-medium py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </main>
      </AppLayout>
    )
  }

  // Loading state
  if (loading) {
    return (
      <AppLayout isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}>
        <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue mx-auto mb-4"></div>
              <p className="text-text-secondary">Loading your bookmarks...</p>
            </div>
          </div>
        </main>
      </AppLayout>
    )
  }

  // No bookmarks state
  if (bookmarks.length === 0) {
    return (
      <AppLayout isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}>
        <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="bg-dark-card border border-dark-hover rounded-lg p-12 max-w-md mx-auto text-center">
              <div className="mb-8">
                <svg className="w-20 h-20 mx-auto text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </div>
              
              <h1 className="text-2xl font-semibold mb-4 text-text-primary">
                No Bookmarks Yet
              </h1>
              
              <p className="text-text-secondary mb-8">
                Welcome {user?.username}! You haven't saved any posts yet. Start exploring and bookmark your favorites to build your personal collection.
              </p>
              
              <button
                onClick={() => router.push('/')}
                className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Start Exploring
              </button>
            </div>
          </div>
        </main>
      </AppLayout>
    )
  }

  // Has bookmarks state
  return (
    <AppLayout isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}>
      <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-semibold mb-2 text-text-primary tracking-tight">
              My Bookmarks
            </h1>
            <p className="text-text-secondary">
              {bookmarks.length} saved post{bookmarks.length === 1 ? '' : 's'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {bookmarks.map((bookmark) => (
              <div key={bookmark.id} className="bg-dark-card border border-dark-hover rounded-lg overflow-hidden hover:border-brand-blue/50 transition-colors duration-200">
                <div className="aspect-square relative">
                  <img 
                    src={bookmark.thumbnailUrl} 
                    alt={bookmark.title || 'Bookmarked post'}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded px-2 py-1 text-xs text-white">
                    {bookmark.source}
                  </div>
                </div>
                
                <div className="p-4">
                  <div className="flex flex-wrap gap-1 mb-2">
                    {bookmark.tags && bookmark.tags.length > 0 ? (
                      <>
                        {bookmark.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="text-xs bg-dark-hover text-text-muted px-2 py-1 rounded">
                            {tag}
                          </span>
                        ))}
                        {bookmark.tags.length > 3 && (
                          <span className="text-xs text-text-muted">+{bookmark.tags.length - 3} more</span>
                        )}
                      </>
                    ) : (
                      <span className="text-xs text-text-muted">No tags</span>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center text-xs text-text-secondary">
                    <span className={`px-2 py-1 rounded ${
                      bookmark.rating === 'safe' ? 'bg-green-500/20 text-green-400' :
                      bookmark.rating === 'questionable' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {bookmark.rating}
                    </span>
                    <span>{new Date(bookmark.addedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </AppLayout>
  )
}