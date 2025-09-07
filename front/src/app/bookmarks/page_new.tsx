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
  }, [isAuthenticated, user, loadBookmarks])

  // Convert simple bookmarks to display format
  useEffect(() => {
    const convertedBookmarks: DisplayBookmark[] = bookmarks.map(bookmark => {
      const postData = bookmark.postData
      
      return {
        id: bookmark.id,
        postId: bookmark.postId,
        title: postData?.tag_string?.split(' ').slice(0, 3).join(' ') || 'Untitled',
        thumbnailUrl: postData?.preview_url || postData?.file_url || '/placeholder.jpg',
        source: bookmark.sourceApi,
        tags: postData?.tag_string?.split(' ').slice(0, 5) || [],
        rating: postData?.rating || 'unknown',
        addedAt: bookmark.createdAt,
        originalData: postData
      }
    })

    setDisplayBookmarks(convertedBookmarks)
  }, [bookmarks])

  // Handle bookmark removal
  const handleRemoveBookmark = async (bookmark: DisplayBookmark) => {
    if (!user) return

    const success = await removeBookmark(user.id, bookmark.postId, bookmark.source)
    if (success) {
      console.log('✅ Bookmark removed successfully')
    } else {
      console.error('❌ Failed to remove bookmark')
    }
  }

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
  if (loading || !authChecked) {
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

  // Error state
  if (error) {
    return (
      <AppLayout isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}>
        <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="bg-dark-card border border-red-500/20 rounded-lg p-12 max-w-md mx-auto text-center">
              <div className="mb-8">
                <svg className="w-20 h-20 mx-auto text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              
              <h1 className="text-2xl font-semibold mb-4 text-text-primary">
                Error Loading Bookmarks
              </h1>
              
              <p className="text-text-secondary mb-8">
                {error}
              </p>
              
              <button
                onClick={() => user && loadBookmarks(user.id)}
                className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Try Again
              </button>
            </div>
          </div>
        </main>
      </AppLayout>
    )
  }

  // No bookmarks state
  if (displayBookmarks.length === 0) {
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
              {displayBookmarks.length} saved post{displayBookmarks.length === 1 ? '' : 's'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayBookmarks.map((bookmark) => (
              <div key={bookmark.id} className="bg-dark-card border border-dark-hover rounded-lg overflow-hidden hover:border-brand-blue/50 transition-colors duration-200 group">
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
                  
                  {/* Remove bookmark button */}
                  <button
                    onClick={() => handleRemoveBookmark(bookmark)}
                    className="absolute top-2 left-2 bg-red-500/80 hover:bg-red-500 backdrop-blur-sm rounded p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    title="Remove bookmark"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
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
                      bookmark.rating === 'safe' || bookmark.rating === 's' ? 'bg-green-500/20 text-green-400' :
                      bookmark.rating === 'questionable' || bookmark.rating === 'q' ? 'bg-yellow-500/20 text-yellow-400' :
                      bookmark.rating === 'explicit' || bookmark.rating === 'e' ? 'bg-red-500/20 text-red-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {bookmark.rating === 's' ? 'safe' : 
                       bookmark.rating === 'q' ? 'questionable' : 
                       bookmark.rating === 'e' ? 'explicit' : 
                       bookmark.rating}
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
