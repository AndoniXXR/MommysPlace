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
  const [selectedPost, setSelectedPost] = useState<DisplayBookmark | null>(null)
  const [showPostModal, setShowPostModal] = useState(false)
  
  // Tag dropdown states
  const [tagDropdownOpen, setTagDropdownOpen] = useState<string | null>(null)
  const [showCopyToast, setShowCopyToast] = useState(false)
  
  const { user, isAuthenticated } = useAuth()
  const { bookmarks, loading, error, loadBookmarks, removeBookmark } = useSimpleBookmarks()
  const router = useRouter()

  // Load user bookmarks when component mounts
  useEffect(() => {
    const initializeBookmarks = async () => {
      if (!isAuthenticated || !user) {
        setAuthChecked(true)
        return
      }
      
      setAuthChecked(true)

      try {
        await loadBookmarks(user.id)
      } catch (err) {
        console.error('Error loading bookmarks:', err)
      }
    }

    initializeBookmarks()
  }, [isAuthenticated, user, loadBookmarks])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      const isInsideDropdown = target && (target as Element).closest('.tag-dropdown')
      
      if (!isInsideDropdown) {
        setTagDropdownOpen(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Convert simple bookmarks to display format
  useEffect(() => {
    const convertedBookmarks: DisplayBookmark[] = bookmarks.map(bookmark => {
      const postData = bookmark.postData
      
      // Extract tags from the new parsed structure
      let allTags: string[] = []
      
      if (bookmark.tags) {
        // Use the parsed categorized tags
        allTags = [
          ...(bookmark.tags.general || []),
          ...(bookmark.tags.artist || []),
          ...(bookmark.tags.character || []),
          ...(bookmark.tags.copyright || []),
          ...(bookmark.tags.species || []),
          ...(bookmark.tags.meta || [])
        ].filter(tag => tag && tag.trim() !== '')
      }
      
      // Fallback to old logic if no categorized tags
      if (allTags.length === 0) {
        // If the bookmark has the old structure with tag_string
        if (postData?.tag_string && typeof postData.tag_string === 'string') {
          allTags = postData.tag_string.split(' ').filter((tag: string) => tag.trim() !== '')
        } 
        // If the bookmark has the new tags array structure
        else if (postData?.tags && Array.isArray(postData.tags)) {
          allTags = postData.tags
        }
      }
      
      // Create title from first few tags
      const title = allTags.slice(0, 3).join(' ') || 'Untitled'
      
      return {
        id: bookmark.id,
        postId: bookmark.postId,
        title: title,
        thumbnailUrl: postData?.preview_url || postData?.file_url || '/placeholder.jpg',
        source: bookmark.sourceApi,
        tags: allTags.slice(0, 50), // Show more tags now that we're parsing them correctly
        rating: postData?.rating || 'unknown',
        addedAt: bookmark.createdAt,
        originalData: {
          ...postData,
          // Include the parsed categorized tags for the modal
          categorizedTags: bookmark.tags
        }
      }
    })

    setDisplayBookmarks(convertedBookmarks)
  }, [bookmarks])

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showPostModal) {
        setShowPostModal(false)
        setSelectedPost(null)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [showPostModal])

  // Handle bookmark removal
  const handleRemoveBookmark = async (bookmark: DisplayBookmark) => {
    if (!user) return

    const success = await removeBookmark(user.id, bookmark.postId, bookmark.source)
    if (success) {
      // Close modal if the removed bookmark was being viewed
      if (selectedPost?.id === bookmark.id) {
        setShowPostModal(false)
        setSelectedPost(null)
      }
    } else {
      console.error('❌ Failed to remove bookmark')
    }
  }

  // Handle view post
  const handleViewPost = (bookmark: DisplayBookmark) => {
    setSelectedPost(bookmark)
    setShowPostModal(true)
  }

  // Helper function to get proxied download URL (same logic as search page)
  const getProxiedDownloadUrl = (imageUrl: string, source: string): string => {
    // For sources that need CORS proxy
    if (source === 'e621' && (imageUrl.includes('e621.net') || imageUrl.includes('e926.net'))) {
      const proxiedUrl = `http://localhost:8081/api/gallery/download?url=${encodeURIComponent(imageUrl)}`
      return proxiedUrl
    }
    
    // Yande.re images need proxy for CORS
    if (source === 'yandere' && (imageUrl.includes('yande.re') || imageUrl.includes('assets.yande.re') || imageUrl.includes('files.yande.re'))) {
      const proxiedUrl = `http://localhost:8081/api/gallery/download?url=${encodeURIComponent(imageUrl)}`
      return proxiedUrl
    }
    
    return imageUrl
  }

  // Handle download
  const handleDownload = async (bookmark: DisplayBookmark) => {
    try {
      const fileUrl = bookmark.originalData?.file_url
      if (!fileUrl) {
        console.error('No file URL available for download')
        return
      }

      // Get proxied download URL (same as search page)
      const downloadUrl = getProxiedDownloadUrl(fileUrl, bookmark.source)
      
      try {
        // Try to fetch and download as blob first
        console.log('Downloading from:', downloadUrl)
        const response = await fetch(downloadUrl)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        
        const link = document.createElement('a')
        link.href = url
        link.download = `${bookmark.source}_${bookmark.postId}.${bookmark.originalData?.file_ext || 'jpg'}`
        link.style.display = 'none'
        
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        // Clean up the blob URL
        setTimeout(() => window.URL.revokeObjectURL(url), 100)
      } catch (fetchError) {
        console.log('Fetch failed, trying direct link method:', fetchError)
        // Fallback to direct link method
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = `${bookmark.source}_${bookmark.postId}.${bookmark.originalData?.file_ext || 'jpg'}`
        link.style.display = 'none'
        
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      console.error('Error downloading file:', error)
      // Final fallback: open URL directly in new tab
      window.open(bookmark.originalData?.file_url, '_blank')
    }
  }

  // Tag action handlers similar to search page
  const handleTagAction = (action: 'new' | 'copy', tag: string, sourceApi: string) => {
    if (action === 'new') {
      // Start new search - navigate to search page with the tag and correct source
      const params = new URLSearchParams({
        q: tag,
        source: sourceApi
      })
      router.push(`/search?${params.toString()}`)
    } else if (action === 'copy') {
      // Copy tag to clipboard
      navigator.clipboard.writeText(tag)
      setShowCopyToast(true)
      setTimeout(() => setShowCopyToast(false), 2000)
    }
    
    // Close dropdown
    setTagDropdownOpen(null)
  }

  // Handle tag click to show dropdown
  const handleTagClick = (event: React.MouseEvent, tagId: string) => {
    event.stopPropagation()
    setTagDropdownOpen(tagDropdownOpen === tagId ? null : tagId)
  }

  // Get file type for display
  const getFileType = (originalData: any) => {
    const ext = originalData?.file_ext?.toLowerCase()
    if (['mp4', 'webm', 'mov'].includes(ext)) return 'video'
    if (['gif'].includes(ext)) return 'gif'
    return 'image'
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

  // Helper function to determine error type and appropriate icon/message
  const getErrorDetails = (errorMessage: string) => {
    if (errorMessage.includes('maintenance') || errorMessage.includes('temporarily unavailable')) {
      return {
        icon: '🔧',
        iconColor: 'text-yellow-400',
        borderColor: 'border-yellow-500/20',
        title: 'Service Under Maintenance',
        subtitle: 'The bookmark service is temporarily unavailable',
        buttonText: 'Check Again',
        showStatusTip: true
      }
    } else if (errorMessage.includes('timeout') || errorMessage.includes('connection')) {
      return {
        icon: '🌐',
        iconColor: 'text-blue-400',
        borderColor: 'border-blue-500/20',
        title: 'Connection Problem',
        subtitle: 'Unable to connect to the bookmark service',
        buttonText: 'Retry Connection',
        showStatusTip: false
      }
    } else if (errorMessage.includes('server error') || errorMessage.includes('Internal server error')) {
      return {
        icon: '⚡',
        iconColor: 'text-orange-400',
        borderColor: 'border-orange-500/20',
        title: 'Server Issue',
        subtitle: 'The bookmark service is experiencing technical difficulties',
        buttonText: 'Try Again',
        showStatusTip: true
      }
    } else {
      return {
        icon: null,
        iconColor: 'text-red-400',
        borderColor: 'border-red-500/20',
        title: 'Error Loading Bookmarks',
        subtitle: 'Something went wrong while loading your bookmarks',
        buttonText: 'Try Again',
        showStatusTip: false
      }
    }
  }

  // Error state
  if (error) {
    const errorDetails = getErrorDetails(error)
    
    return (
      <AppLayout isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}>
        <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className={`bg-dark-card border ${errorDetails.borderColor} rounded-lg p-12 max-w-md mx-auto text-center`}>
              <div className="mb-8">
                {errorDetails.icon ? (
                  <div className="text-6xl mb-4">
                    {errorDetails.icon}
                  </div>
                ) : (
                  <svg className={`w-20 h-20 mx-auto ${errorDetails.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                )}
              </div>
              
              <h1 className="text-2xl font-semibold mb-2 text-text-primary">
                {errorDetails.title}
              </h1>
              
              <p className="text-text-secondary mb-4">
                {errorDetails.subtitle}
              </p>
              
              <div className="bg-dark-bg/50 border border-dark-hover rounded-lg p-3 mb-6">
                <p className="text-xs text-text-muted break-words">
                  {error}
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => user && loadBookmarks(user.id)}
                  className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  {errorDetails.buttonText}
                </button>
                
                {errorDetails.showStatusTip && (
                  <p className="text-xs text-text-muted">
                    💡 If the problem persists, the service might be under maintenance. Please try again in a few minutes.
                  </p>
                )}
              </div>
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
              <div key={bookmark.id} onClick={() => handleViewPost(bookmark)} className="bg-dark-card border border-dark-hover rounded-lg overflow-hidden hover:border-brand-blue/50 transition-colors duration-200 group cursor-pointer">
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
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveBookmark(bookmark);
                    }}
                    className="absolute top-2 left-2 bg-red-500/80 hover:bg-red-500 backdrop-blur-sm rounded p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    title="Remove bookmark"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                
                <div className="p-4">
                  <div className="flex flex-wrap gap-1 mb-3">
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
                  
                  <div className="flex justify-between items-center text-xs text-text-secondary mb-3">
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

                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewPost(bookmark);
                      }}
                      className="flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white text-xs font-medium py-2 px-3 rounded transition-colors duration-200 flex items-center justify-center gap-1"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(bookmark);
                      }}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium py-2 px-3 rounded transition-colors duration-200 flex items-center justify-center gap-1"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Post View Modal */}
        {showPostModal && selectedPost && (
          <div 
            className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowPostModal(false)
                setSelectedPost(null)
              }
            }}
          >
            <div className="bg-dark-card border border-dark-hover rounded-lg max-w-6xl max-h-[95vh] w-full overflow-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-dark-hover">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold text-text-primary">
                    Post View
                  </h2>
                  <span className="text-sm text-text-muted bg-dark-hover px-2 py-1 rounded">
                    {selectedPost.source}
                  </span>
                  <span className="text-sm text-text-muted">
                    ID: {selectedPost.postId}
                  </span>
                </div>
                <button
                  onClick={() => setShowPostModal(false)}
                  className="p-2 hover:bg-dark-hover rounded-lg transition-colors text-text-muted hover:text-text-primary"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-col lg:flex-row">
                {/* Media Section */}
                <div className="flex-1 p-4">
                  <div className="bg-dark-bg rounded-lg overflow-hidden">
                    {getFileType(selectedPost.originalData) === 'video' ? (
                      <video
                        className="w-full h-auto max-h-[70vh] object-contain"
                        controls
                        preload="metadata"
                        poster={selectedPost.originalData?.preview_url}
                      >
                        <source 
                          src={selectedPost.originalData?.file_url} 
                          type={`video/${selectedPost.originalData?.file_ext}`} 
                        />
                        Your browser does not support the video tag.
                      </video>
                    ) : (
                      <img
                        src={selectedPost.originalData?.file_url || selectedPost.thumbnailUrl}
                        alt={selectedPost.title}
                        className="w-full h-auto max-h-[70vh] object-contain"
                        loading="lazy"
                      />
                    )}
                  </div>

                  {/* Media Actions */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleDownload(selectedPost)}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download Original
                    </button>
                  </div>
                </div>

                {/* Info Section */}
                <div className="lg:w-96 p-4 border-t lg:border-t-0 lg:border-l border-dark-hover">
                  {/* Post Info */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-text-primary mb-3">Post Information</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted">Source:</span>
                        <span className="text-text-primary font-medium">{selectedPost.source}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted">Post ID:</span>
                        <span className="text-text-primary font-mono">{selectedPost.postId}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted">Rating:</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          selectedPost.rating === 'safe' || selectedPost.rating === 's' ? 'bg-green-500/20 text-green-400' :
                          selectedPost.rating === 'questionable' || selectedPost.rating === 'q' ? 'bg-yellow-500/20 text-yellow-400' :
                          selectedPost.rating === 'explicit' || selectedPost.rating === 'e' ? 'bg-red-500/20 text-red-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {selectedPost.rating === 's' ? 'Safe' : 
                           selectedPost.rating === 'q' ? 'Questionable' : 
                           selectedPost.rating === 'e' ? 'Explicit' : 
                           selectedPost.rating}
                        </span>
                      </div>
                      {selectedPost.originalData?.width && selectedPost.originalData?.height && (
                        <div className="flex justify-between items-center">
                          <span className="text-text-muted">Dimensions:</span>
                          <span className="text-text-primary">{selectedPost.originalData.width} × {selectedPost.originalData.height}</span>
                        </div>
                      )}
                      {selectedPost.originalData?.file_ext && (
                        <div className="flex justify-between items-center">
                          <span className="text-text-muted">Format:</span>
                          <span className="text-text-primary uppercase">{selectedPost.originalData.file_ext}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-text-muted">Added:</span>
                        <span className="text-text-primary">{new Date(selectedPost.addedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-text-primary mb-3">Tags</h3>
                    <div className="max-h-80 overflow-y-auto space-y-4">
                      {selectedPost.originalData?.categorizedTags ? (
                        // Show categorized tags like in search page
                        <>
                          {selectedPost.originalData.categorizedTags.artist.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-text-primary mb-2">Artist ({selectedPost.originalData.categorizedTags.artist.length})</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPost.originalData.categorizedTags.artist.map((tag: string, index: number) => (
                                  <div key={index} className="relative tag-dropdown">
                                    <span
                                      onClick={(e) => handleTagClick(e, `artist-${tag}-${index}`)}
                                      className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded hover:bg-purple-500/30 transition-colors cursor-pointer"
                                    >
                                      {tag}
                                    </span>
                                    {tagDropdownOpen === `artist-${tag}-${index}` && (
                                      <div className="absolute top-full left-0 mt-1 bg-black/90 border border-gray-700 rounded shadow-lg z-[9999] min-w-[140px]">
                                        <button
                                          onClick={() => handleTagAction('new', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                          </svg>
                                          Nueva búsqueda
                                        </button>
                                        <button
                                          onClick={() => handleTagAction('copy', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                          </svg>
                                          Copiar
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedPost.originalData.categorizedTags.character.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-text-primary mb-2">Character ({selectedPost.originalData.categorizedTags.character.length})</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPost.originalData.categorizedTags.character.map((tag: string, index: number) => (
                                  <div key={index} className="relative tag-dropdown">
                                    <span
                                      onClick={(e) => handleTagClick(e, `character-${tag}-${index}`)}
                                      className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded hover:bg-green-500/30 transition-colors cursor-pointer"
                                    >
                                      {tag}
                                    </span>
                                    {tagDropdownOpen === `character-${tag}-${index}` && (
                                      <div className="absolute top-full left-0 mt-1 bg-black/90 border border-gray-700 rounded shadow-lg z-[9999] min-w-[140px]">
                                        <button
                                          onClick={() => handleTagAction('new', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                          </svg>
                                          Nueva búsqueda
                                        </button>
                                        <button
                                          onClick={() => handleTagAction('copy', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                          </svg>
                                          Copiar
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedPost.originalData.categorizedTags.copyright.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-text-primary mb-2">Copyright ({selectedPost.originalData.categorizedTags.copyright.length})</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPost.originalData.categorizedTags.copyright.map((tag: string, index: number) => (
                                  <div key={index} className="relative tag-dropdown">
                                    <span
                                      onClick={(e) => handleTagClick(e, `copyright-${tag}-${index}`)}
                                      className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded hover:bg-yellow-500/30 transition-colors cursor-pointer"
                                    >
                                      {tag}
                                    </span>
                                    {tagDropdownOpen === `copyright-${tag}-${index}` && (
                                      <div className="absolute top-full left-0 mt-1 bg-black/90 border border-gray-700 rounded shadow-lg z-[9999] min-w-[140px]">
                                        <button
                                          onClick={() => handleTagAction('new', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                          </svg>
                                          Nueva búsqueda
                                        </button>
                                        <button
                                          onClick={() => handleTagAction('copy', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                          </svg>
                                          Copiar
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedPost.originalData.categorizedTags.species.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-text-primary mb-2">Species ({selectedPost.originalData.categorizedTags.species.length})</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPost.originalData.categorizedTags.species.map((tag: string, index: number) => (
                                  <div key={index} className="relative tag-dropdown">
                                    <span
                                      onClick={(e) => handleTagClick(e, `species-${tag}-${index}`)}
                                      className="text-xs bg-orange-500/20 text-orange-300 px-2 py-1 rounded hover:bg-orange-500/30 transition-colors cursor-pointer"
                                    >
                                      {tag}
                                    </span>
                                    {tagDropdownOpen === `species-${tag}-${index}` && (
                                      <div className="absolute top-full left-0 mt-1 bg-black/90 border border-gray-700 rounded shadow-lg z-[9999] min-w-[140px]">
                                        <button
                                          onClick={() => handleTagAction('new', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                          </svg>
                                          Nueva búsqueda
                                        </button>
                                        <button
                                          onClick={() => handleTagAction('copy', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                          </svg>
                                          Copiar
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {selectedPost.originalData.categorizedTags.meta.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-text-primary mb-2">Meta ({selectedPost.originalData.categorizedTags.meta.length})</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPost.originalData.categorizedTags.meta.map((tag: string, index: number) => (
                                  <div key={index} className="relative tag-dropdown">
                                    <span
                                      onClick={(e) => handleTagClick(e, `meta-${tag}-${index}`)}
                                      className="text-xs bg-gray-500/20 text-gray-300 px-2 py-1 rounded hover:bg-gray-500/30 transition-colors cursor-pointer"
                                    >
                                      {tag}
                                    </span>
                                    {tagDropdownOpen === `meta-${tag}-${index}` && (
                                      <div className="absolute top-full left-0 mt-1 bg-black/90 border border-gray-700 rounded shadow-lg z-[9999] min-w-[140px]">
                                        <button
                                          onClick={() => handleTagAction('new', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                          </svg>
                                          Nueva búsqueda
                                        </button>
                                        <button
                                          onClick={() => handleTagAction('copy', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                          </svg>
                                          Copiar
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {selectedPost.originalData.categorizedTags.general.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-text-primary mb-2">General ({selectedPost.originalData.categorizedTags.general.length})</h4>
                              <div className="flex flex-wrap gap-1">
                                {selectedPost.originalData.categorizedTags.general.map((tag: string, index: number) => (
                                  <div key={index} className="relative tag-dropdown">
                                    <span
                                      onClick={(e) => handleTagClick(e, `general-${tag}-${index}`)}
                                      className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded hover:bg-blue-500/30 transition-colors cursor-pointer"
                                    >
                                      {tag}
                                    </span>
                                    {tagDropdownOpen === `general-${tag}-${index}` && (
                                      <div className="absolute top-full left-0 mt-1 bg-black/90 border border-gray-700 rounded shadow-lg z-[9999] min-w-[140px]">
                                        <button
                                          onClick={() => handleTagAction('new', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                          </svg>
                                          Nueva búsqueda
                                        </button>
                                        <button
                                          onClick={() => handleTagAction('copy', tag, selectedPost.source)}
                                          className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                        >
                                          <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                          </svg>
                                          Copiar
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      ) : selectedPost.tags && selectedPost.tags.length > 0 ? (
                        // Fallback to simple tag list
                        <div className="flex flex-wrap gap-2">
                          {selectedPost.tags.map((tag, index) => (
                            <div key={index} className="relative tag-dropdown">
                              <span
                                onClick={(e) => handleTagClick(e, `fallback-${tag}-${index}`)}
                                className="text-xs bg-dark-hover text-text-muted px-2 py-1 rounded hover:bg-brand-blue/20 transition-colors cursor-pointer"
                              >
                                {tag}
                              </span>
                              {tagDropdownOpen === `fallback-${tag}-${index}` && (
                                <div className="absolute top-full left-0 mt-1 bg-black/90 border border-gray-700 rounded shadow-lg z-[9999] min-w-[140px]">
                                  <button
                                    onClick={() => handleTagAction('new', tag, selectedPost.source)}
                                    className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                  >
                                    <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    Nueva búsqueda
                                  </button>
                                  <button
                                    onClick={() => handleTagAction('copy', tag, selectedPost.source)}
                                    className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                                  >
                                    <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                    Copiar
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-text-muted text-sm">No tags available</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <button
                      onClick={() => handleRemoveBookmark(selectedPost)}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Remove Bookmark
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Copy Toast Notification */}
      {showCopyToast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          {/* Blur background */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
          
          {/* Toast message */}
          <div className="relative bg-black/90 backdrop-blur-md border border-gray-700 rounded-lg px-6 py-3 shadow-xl animate-pulse">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-white font-medium">Tag copiado al portapapeles</span>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
