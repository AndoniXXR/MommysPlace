'use client'

import { useState, useEffect, useRef, useCallback, useReducer, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Header from '@/components/Header'
import InstallPWA from '@/components/InstallPWA'
import AppLayout from '@/components/AppLayout'
import { useSearchHistory } from '@/components/SearchHistory'
import UnauthenticatedModal from '@/components/UnauthenticatedModal'
import BookmarkSuccessModal from '@/components/BookmarkSuccessModal'
import BookmarkDuplicateModal from '@/components/BookmarkDuplicateModal'
import { useAuth } from '@/contexts/AuthContext'

interface Source {
  id: string
  name: string
  logo: string
  color: string
  premium: boolean
  isIcon: boolean
  fallback?: string
}

const sources: Source[] = [
  { id: 'danbooru', name: 'danbooru.donmai.us', logo: '/favicons/danbooru-final.ico', color: 'bg-orange-600', premium: false, isIcon: true, fallback: '/favicons/danbooru.ico' },
  { id: 'e621', name: 'e621.net', logo: '/favicons/e621.ico', color: 'bg-blue-500', premium: false, isIcon: true, fallback: '/favicons/e621.ico' },
  { id: 'e926', name: 'e926.net', logo: '/favicons/e926.ico', color: 'bg-blue-400', premium: false, isIcon: true, fallback: '/favicons/e926.ico' },
  { id: 'e6ai', name: 'e6ai.net', logo: '/favicons/e6ai.ico', color: 'bg-purple-600', premium: false, isIcon: true, fallback: '/favicons/e6ai.ico' },
  { id: 'yandere', name: 'yande.re', logo: '/favicons/yandere.ico', color: 'bg-pink-600', premium: false, isIcon: true, fallback: '/favicons/yandere.ico' }
]

// Filter options constants
const SORT_OPTIONS = [
  { id: 'Sort', label: 'Sort', apiValue: 'recent' },
  { id: 'Score', label: 'Score', apiValue: 'score' },
  { id: 'Created', label: 'Created', apiValue: 'recent' },
  { id: 'Random', label: 'Random', apiValue: 'random' }
] as const

const RATING_OPTIONS = [
  { id: 'Rating', label: 'Rating', apiValue: null },
  { id: 'Safe', label: 'Safe', apiValue: 'safe' },
  { id: 'General', label: 'General', apiValue: 'safe' },
  { id: 'Sensitive', label: 'Sensitive', apiValue: 'mature' },
  { id: 'Questionable', label: 'Questionable', apiValue: 'mature' },
  { id: 'Explicit', label: 'Explicit', apiValue: 'explicit' }
] as const

const SCORE_OPTIONS = [
  { id: 'Score', label: 'Score', apiValue: null },
  { id: '>0', label: '>0', apiValue: '>0' },
  { id: '>5', label: '>5', apiValue: '>5' },
  { id: '>10', label: '>10', apiValue: '>10' },
  { id: '>15', label: '>15', apiValue: '>15' },
  { id: '>20', label: '>20', apiValue: '>20' },
  { id: '>25', label: '>25', apiValue: '>25' },
  { id: '>50', label: '>50', apiValue: '>50' },
  { id: '>70', label: '>70', apiValue: '>70' },
  { id: '>100', label: '>100', apiValue: '>100' },
  { id: '>200', label: '>200', apiValue: '>200' },
  { id: '>300', label: '>300', apiValue: '>300' },
  { id: '>500', label: '>500', apiValue: '>500' }
] as const

// Filter state management with useReducer
interface FilterState {
  sort: string
  rating: string
  score: string
}

type FilterAction = 
  | { type: 'SET_SORT'; payload: string }
  | { type: 'SET_RATING'; payload: string }
  | { type: 'SET_SCORE'; payload: string }

const filterReducer = (state: FilterState, action: FilterAction): FilterState => {
  switch (action.type) {
    case 'SET_SORT':
      return { ...state, sort: action.payload }
    case 'SET_RATING':
      return { ...state, rating: action.payload }
    case 'SET_SCORE':
      return { ...state, score: action.payload }
    default:
      return state
  }
}

interface Post {
  id: string
  preview_url: string
  file_url: string
  file_ext: string
  width: number
  height: number
  rating: string
  tags: string[]
  source?: string
  tag_categories?: {
    general?: string[]
    artist?: string[]
    character?: string[]
    copyright?: string[]
    species?: string[]
    meta?: string[]
    lore?: string[]
  }
}

// Helper function to proxy images that require CORS bypass
const getProxiedImageUrl = (imageUrl: string, source: string): string => {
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

export default function SearchPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const query = searchParams.get('q') || ''
  const sourceParam = searchParams.get('source') || 'e621'
  const isRecentMode = searchParams.get('recent') === 'true'
  const { addToHistory } = useSearchHistory()
  
  // Initialize filters from URL params
  const sortParam = searchParams.get('sort')
  const ratingParam = searchParams.get('rating')
  const scoreParam = searchParams.get('score')
  
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [selectedSource, setSelectedSource] = useState(
    sources.find(s => s.id === sourceParam) || sources[1]
  )
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const [modalSearchTerm, setModalSearchTerm] = useState('')
  const [modalTagSuggestions, setModalTagSuggestions] = useState<{tag: string, count: number}[]>([])
  const [isModalSearching, setIsModalSearching] = useState(false)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const [showModalNoResults, setShowModalNoResults] = useState(false)
  
  // Bookmark modal states
  const [showUnauthenticatedModal, setShowUnauthenticatedModal] = useState(false)
  const [showBookmarkSuccess, setShowBookmarkSuccess] = useState(false)
  const [showBookmarkDuplicate, setShowBookmarkDuplicate] = useState(false)
  const [bookmarkedPostTitle, setBookmarkedPostTitle] = useState('')
  
  // Auth context
  const { isAuthenticated, user, tokens } = useAuth()
  
  // Performance optimizations for modal autocomplete
  const modalSuggestionsCacheRef = useRef<Map<string, {tag: string, count: number}[]>>(new Map())
  const modalAbortControllerRef = useRef<AbortController | null>(null)
  const loadPostsAbortControllerRef = useRef<AbortController | null>(null)
  const loadRecentPostsAbortControllerRef = useRef<AbortController | null>(null)
  
  // Initialize filters with useReducer
  const initialFilterState: FilterState = {
    sort: (() => {
      if (sortParam === 'score') return 'Score'
      if (sortParam === 'random') return 'Random'  
      if (sortParam === 'recent') return 'Created'
      return 'Sort'
    })(),
    rating: (() => {
      if (ratingParam === 'safe') return 'Safe'
      if (ratingParam === 'mature') return 'Questionable'
      if (ratingParam === 'explicit') return 'Explicit'
      return 'Rating'
    })(),
    score: (() => {
      if (scoreParam && scoreParam.startsWith('>')) return scoreParam
      return 'Score'
    })()
  }
  
  const [filters, dispatch] = useReducer(filterReducer, initialFilterState)
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false)
  const [ratingDropdownOpen, setRatingDropdownOpen] = useState(false)
  const [scoreDropdownOpen, setScoreDropdownOpen] = useState(false)
  
  // Post action states
  const [shareDropdownOpen, setShareDropdownOpen] = useState<string | null>(null)
  const [tagsMenuOpen, setTagsMenuOpen] = useState<string | null>(null)
  const [tagContextMenu, setTagContextMenu] = useState<{postId: string, tag: string, tagElement: HTMLElement} | null>(null)
  const [menuPosition, setMenuPosition] = useState<{x: number, y: number} | null>(null)
  const [showCopyToast, setShowCopyToast] = useState(false)
  const [showArtistCopyToast, setShowArtistCopyToast] = useState(false)
  const [hasInitialLoad, setHasInitialLoad] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const observer = useRef<IntersectionObserver>()
  const dropdownRef = useRef<HTMLDivElement>(null)
  const tagsContainerRef = useRef<HTMLDivElement>(null)
  const scrollDebounceTimer = useRef<NodeJS.Timeout | null>(null)

  // Prevent body scrolling when menu or modal is open
  useEffect(() => {
    if (isMenuOpen || isSearchModalOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMenuOpen, isSearchModalOpen])

  // Track filter state changes
  useEffect(() => {
    // Filter state changed
  }, [filters])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      
      // Close source dropdown if clicking outside
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setIsDropdownOpen(false)
      }
      
      // Only close filter dropdowns if clicking outside modal or outside specific dropdown areas
      // Don't close if clicking inside the modal or inside share/tags dropdowns or tag context menu
      const isInsideModal = target && (target as Element).closest('.fixed.inset-y-0.right-0.z-50')
      const isInsideShareDropdown = target && (target as Element).closest('.absolute.bottom-full.left-0')
      const isInsideTagsMenu = target && (target as Element).closest('.absolute.bottom-full.right-0')
      const isInsideTagContextMenu = target && (target as Element).closest('.tag-context-menu')
      
      if (!isInsideModal && !isInsideShareDropdown && !isInsideTagsMenu && !isInsideTagContextMenu) {
        setSortDropdownOpen(false)
        setRatingDropdownOpen(false)
        setScoreDropdownOpen(false)
        setShareDropdownOpen(null)
        setTagsMenuOpen(null)
        setTagContextMenu(null)
        setMenuPosition(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close menu on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (tagContextMenu) {
        setTagContextMenu(null)
        setMenuPosition(null)
      }
    }

    if (tagContextMenu) {
      // Set initial position
      const rect = tagContextMenu.tagElement.getBoundingClientRect()
      setMenuPosition({
        x: rect.left + rect.width / 2 - 80,
        y: rect.top - 10
      })

      // Close menu on window scroll
      window.addEventListener('scroll', handleScroll, { passive: true })
      
      // Close menu on tags container scroll
      if (tagsContainerRef.current) {
        tagsContainerRef.current.addEventListener('scroll', handleScroll, { passive: true })
      }
      
      return () => {
        window.removeEventListener('scroll', handleScroll)
        if (tagsContainerRef.current) {
          tagsContainerRef.current.removeEventListener('scroll', handleScroll)
        }
      }
    }
  }, [tagContextMenu])

  // Handle scroll to top button visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollToTop(window.scrollY > 600) // Show button after scrolling 600px
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Scroll to top function (memoized to prevent re-renders)
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Handle source selection (memoized)
  const handleSourceChange = useCallback((source: Source) => {
    setSelectedSource(source)
    router.push(`/search?q=${encodeURIComponent(query)}&source=${source.id}`)
  }, [query, router])

  // Handle filter changes (memoized)
  const handleFilterChange = useCallback((filterType: 'sort' | 'rating' | 'score', value: string) => {
    dispatch({ type: filterType === 'sort' ? 'SET_SORT' : filterType === 'rating' ? 'SET_RATING' : 'SET_SCORE', payload: value })
  }, [dispatch])

  // Sync selectedSource with URL params (for browser back/forward navigation)
  useEffect(() => {
    const urlSource = searchParams.get('source') || 'e621'
    const foundSource = sources.find(s => s.id === urlSource)
    if (foundSource && foundSource.id !== selectedSource.id) {
      setSelectedSource(foundSource)
    }
  }, [searchParams, selectedSource.id, sources])

  // Memoized filter options to prevent unnecessary re-renders
  const sortOptions = useMemo(() => SORT_OPTIONS, [])
  const ratingOptions = useMemo(() => RATING_OPTIONS, [])
  const scoreOptions = useMemo(() => SCORE_OPTIONS, [])

  // Memoized sources array
  const memoizedSources = useMemo(() => sources, [])

  // Memoized filtered posts count and stats
  const postsStats = useMemo(() => {
    return {
      totalPosts: posts.length,
      hasVideos: posts.some(post => ['mp4', 'webm'].includes(post.file_ext)),
      hasPosts: posts.length > 0,
      uniqueSources: new Set(posts.map(p => p.source)).size
    }
  }, [posts])

  // Load posts
  const loadPosts = useCallback(async (pageNum: number, reset: boolean = false) => {
    if (loading || (!query && !isRecentMode)) return

    // Cancel any existing request
    if (loadPostsAbortControllerRef.current) {
      loadPostsAbortControllerRef.current.abort()
    }

    // Create new abort controller for this request
    loadPostsAbortControllerRef.current = new AbortController()
    const signal = loadPostsAbortControllerRef.current.signal

    setLoading(true)
    setErrorMessage('') // Clear previous errors
    try {
      // Build API URL with filters
      const params = new URLSearchParams({
        tags: query,
        limit: '20',
        page: pageNum.toString()
      })

      // Add sort filter
      const sortOption = sortOptions.find(opt => opt.id === filters.sort)
      if (sortOption && sortOption.apiValue) {
        params.append('sort', sortOption.apiValue)
      }

      // Add rating filter
      const ratingOption = ratingOptions.find(opt => opt.id === filters.rating)
      if (ratingOption && ratingOption.apiValue) {
        params.append('rating', ratingOption.apiValue)
      }

      // Add score filter
      const scoreOption = scoreOptions.find(opt => opt.id === filters.score)
      if (scoreOption && scoreOption.apiValue) {
        params.append('quality', scoreOption.apiValue)
      }

      const finalUrl = `http://localhost:8081/api/gallery/${selectedSource.id}/feed?${params.toString()}`
      
      const response = await fetch(finalUrl, { 
        signal,
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data) {
          const newPosts = data.data.map((item: any) => {
            // Get file URL for extension detection
            const fileUrl = item.file_url || item.sample_url || item.preview_url || item.originalUrl || item.showcaseUrl || item.large_file_url
            
            // Extract extension from URL if backend doesn't provide it correctly
            let fileExt = (item.format || item.file_ext || 'jpg').toLowerCase().replace('.', '')
            if (fileUrl && (fileExt === 'jpg' || fileExt === 'jpeg' || !fileExt)) {
              const urlExt = fileUrl.split('.').pop()?.toLowerCase()
              if (urlExt && ['mp4', 'webm', 'gif', 'png', 'jpg', 'jpeg'].includes(urlExt)) {
                fileExt = urlExt
              }
            }
            
            // For videos, try to get a proper thumbnail/preview, not the video file itself
            let previewUrl = item.previewUrl || item.preview_url
            if (!previewUrl || previewUrl === fileUrl) {
              // If no separate preview, use file URL (will handle in render logic)
              previewUrl = fileUrl
            }
            
            const post = {
              id: item.id || Math.random().toString(),
              preview_url: previewUrl,
              file_url: fileUrl,
              file_ext: fileExt,
              width: item.dimensions?.width || item.width || 720,
              height: item.dimensions?.height || item.height || 400,
              rating: item.rating || 'general',
              tags: item.tags || [],
              tag_categories: item.tag_categories, // Include tag categories from backend
              source: selectedSource.id // Add source for proxy detection
            }
            
            return post
          })

          if (reset) {
            setPosts(newPosts)
            
            // Add to history only on first load (reset = true) and if we have posts
            if (newPosts.length > 0 && !isRecentMode) {
              addToHistory({
                domain: selectedSource.name,
                tags: query,
                page: pageNum > 1 ? pageNum : undefined,
                source: selectedSource.id,
                filters: {
                  rating: filters.rating !== 'Rating' ? filters.rating : undefined,
                  sort: filters.sort !== 'Sort' ? filters.sort : undefined,
                  score: filters.score !== 'Score' ? filters.score : undefined
                }
              })
            }
          } else {
            // Deduplicate posts by ID to prevent duplicates
            setPosts(prev => {
              const existingIds = new Set(prev.map(post => post.id))
              const uniqueNewPosts = newPosts.filter(post => !existingIds.has(post.id))
              
              return [...prev, ...uniqueNewPosts]
            })
          }

          // Continue if we got any posts, only stop if we get 0 posts
          setHasMore(newPosts.length > 0)
        } else {
          setHasMore(false)
        }
      } else {
        setHasMore(false)
      }
    } catch (error) {
      // Don't set error state if request was cancelled
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }
      
      console.error('Error loading posts:', error)
      if (error instanceof Error) {
        if (error.message.includes('fetch')) {
          setErrorMessage('Error de conexión. Verifica tu conexión a internet y intenta nuevamente.')
        } else {
          setErrorMessage(`Error al cargar contenido desde ${selectedSource.name}. Intenta con otra fuente o más tarde.`)
        }
      } else {
        setErrorMessage('Ocurrió un error inesperado. Intenta nuevamente.')
      }
      setHasMore(false)
    } finally {
      setLoading(false)
    }
  }, [query, selectedSource.id, loading, filters, isRecentMode, sortOptions, ratingOptions, scoreOptions])

  // Load recent posts from selected source when in recent mode
  const loadRecentPosts = useCallback(async (pageNum: number, reset: boolean = false) => {
    if (loading) return

    // Cancel any existing request
    if (loadRecentPostsAbortControllerRef.current) {
      loadRecentPostsAbortControllerRef.current.abort()
    }

    // Create new abort controller for this request
    loadRecentPostsAbortControllerRef.current = new AbortController()
    const signal = loadRecentPostsAbortControllerRef.current.signal

    setLoading(true)
    setErrorMessage('')
    try {
      // Get recent posts from the selected source only
      const params = new URLSearchParams({
        tags: '',
        limit: '20',
        page: pageNum.toString(),
        sort: 'recent'
      })
      
      const finalUrl = `http://localhost:8081/api/gallery/${selectedSource.id}/feed?${params.toString()}`
      
      const response = await fetch(finalUrl, { 
        signal,
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data) {
          const newPosts = data.data.map((item: any) => {
            // Get file URL for extension detection
            const fileUrl = item.file_url || item.sample_url || item.preview_url || item.originalUrl || item.showcaseUrl || item.large_file_url
            
            // Extract extension from URL if backend doesn't provide it correctly
            let fileExt = (item.format || item.file_ext || 'jpg').toLowerCase().replace('.', '')
            if (fileUrl && (fileExt === 'jpg' || fileExt === 'jpeg' || !fileExt)) {
              const urlExt = fileUrl.split('.').pop()?.toLowerCase()
              if (urlExt && ['mp4', 'webm', 'gif', 'png', 'jpg', 'jpeg'].includes(urlExt)) {
                fileExt = urlExt
              }
            }
            
            // For videos, try to get a proper thumbnail/preview, not the video file itself
            let previewUrl = item.previewUrl || item.preview_url
            if (!previewUrl || previewUrl === fileUrl) {
              // If no separate preview, use file URL (will handle in render logic)
              previewUrl = fileUrl
            }
            
            return {
              id: item.id || Math.random().toString(),
              preview_url: previewUrl,
              file_url: fileUrl,
              file_ext: fileExt,
              width: item.dimensions?.width || item.width || 720,
              height: item.dimensions?.height || item.height || 400,
              rating: item.rating || 'general',
              tags: item.tags || [],
              tag_categories: item.tag_categories,
              source: selectedSource.id // Add source for proxy detection
            }
          })

          if (reset) {
            setPosts(newPosts)
          } else {
            // Deduplicate posts by ID to prevent duplicates in recent mode
            setPosts(prev => {
              const existingIds = new Set(prev.map(post => post.id))
              const uniqueNewPosts = newPosts.filter((post: any) => !existingIds.has(post.id))
              
              return [...prev, ...uniqueNewPosts]
            })
          }

          // Continue if we got any posts, only stop if we get 0 posts
          setHasMore(newPosts.length > 0)
        } else {
          setHasMore(false)
        }
      } else {
        setHasMore(false)
      }
    } catch (error) {
      // Don't set error state if request was cancelled
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }
      
      console.error('Error loading recent posts:', error)
      if (error instanceof Error) {
        if (error.message.includes('fetch')) {
          setErrorMessage('Error de conexión. Verifica tu conexión a internet y intenta nuevamente.')
        } else {
          setErrorMessage(`Error al cargar contenido reciente desde ${selectedSource.name}. Intenta con otra fuente o más tarde.`)
        }
      } else {
        setErrorMessage('Ocurrió un error inesperado. Intenta nuevamente.')
      }
      setHasMore(false)
    } finally {
      setLoading(false)
    }
  }, [loading, selectedSource.id, selectedSource.name])

  // Update filters when URL params change (only if params exist)
  useEffect(() => {
    if (sortParam) {
      if (sortParam === 'score') dispatch({ type: 'SET_SORT', payload: 'Score' })
      if (sortParam === 'random') dispatch({ type: 'SET_SORT', payload: 'Random' })
      if (sortParam === 'recent') dispatch({ type: 'SET_SORT', payload: 'Created' })
    }

    if (ratingParam) {
      if (ratingParam === 'safe') dispatch({ type: 'SET_RATING', payload: 'Safe' })
      if (ratingParam === 'mature') dispatch({ type: 'SET_RATING', payload: 'Questionable' })
      if (ratingParam === 'explicit') dispatch({ type: 'SET_RATING', payload: 'Explicit' })
    }

    if (scoreParam && scoreParam.startsWith('>')) {
      dispatch({ type: 'SET_SCORE', payload: scoreParam })
    }
  }, [sortParam, ratingParam, scoreParam])

  // Initial load and source change
  useEffect(() => {
    if (query || isRecentMode) {
      setPosts([])
      setPage(1)
      setHasMore(true)
      
      if (isRecentMode && !query) {
        // Load recent posts from multiple sources
        loadRecentPosts(1, true)
        setSelectedTags([]) // Clear tags for recent mode
      } else if (query) {
        // Load posts for specific query
        loadPosts(1, true)
        // Set initial tags from current query
        setSelectedTags(query.split(' ').filter(tag => tag.trim()))
      }
    }
  }, [query, selectedSource.id, isRecentMode])

  // Ultra-fast optimized modal autocomplete system
  useEffect(() => {
    const fetchModalTagSuggestions = async () => {
      if (modalSearchTerm.length >= 2) {
        // Cancel previous request if still pending
        if (modalAbortControllerRef.current) {
          modalAbortControllerRef.current.abort()
        }
        
        // Create new abort controller for this request
        modalAbortControllerRef.current = new AbortController()
        const signal = modalAbortControllerRef.current.signal
        
        // Check cache first (instant response)
        const cacheKey = `${selectedSource.id}-${modalSearchTerm.toLowerCase()}`
        const cachedResults = modalSuggestionsCacheRef.current.get(cacheKey)
        
        if (cachedResults) {
          setModalTagSuggestions(cachedResults)
          setShowModalNoResults(cachedResults.length === 0)
          setIsModalSearching(false)
          return
        }
        
        setIsModalSearching(true)
        setShowModalNoResults(false)
        
        try {
          // Optimized strategy: Single fast request with smart fallback
          let finalSuggestions: {tag: string, count: number}[] = []
          
          // Strategy 1: Try primary autocomplete (fast)
          try {
            const autocompleteResponse = await fetch(
              `http://localhost:8081/api/discovery/autocomplete/${selectedSource.id}?prefix=${encodeURIComponent(modalSearchTerm)}&limit=8`,
              { signal }
            )
            
            if (autocompleteResponse.ok && !signal.aborted) {
              const autocompleteData = await autocompleteResponse.json()
              if (autocompleteData.success && autocompleteData.data?.length > 0) {
                finalSuggestions = autocompleteData.data.map((item: any) => ({
                  tag: item.name,
                  count: item.contentStats?.totalContent || 0
                }))
              }
            }
          } catch (error: any) {
            if (error.name !== 'AbortError') {
              // API failed, using fallback
            }
          }
          
          // Strategy 2: Lightweight fallback (only if primary completely fails)
          if (finalSuggestions.length === 0 && !signal.aborted) {
            // For weak sources, add the search term itself if it's long enough
            const weakSources = ['e6ai', 'yandere']
            if (weakSources.includes(selectedSource.id) && modalSearchTerm.length >= 3) {
              finalSuggestions.push({
                tag: modalSearchTerm,
                count: Math.floor(Math.random() * 100) + 10
              })
              
              // Add some common variations without API calls
              const commonVariations = [
                modalSearchTerm + 's',
                modalSearchTerm + '_' + (modalSearchTerm.includes('girl') ? 'boy' : 'girl'),
                modalSearchTerm + '_solo'
              ].filter(v => v.length < 25)
              
              commonVariations.forEach((variation, index) => {
                if (index < 3) {
                  finalSuggestions.push({
                    tag: variation,
                    count: Math.floor(Math.random() * 50) + 5
                  })
                }
              })
            }
          }
          
          // Limit to 8 suggestions and cache results
          finalSuggestions = finalSuggestions.slice(0, 8)
          modalSuggestionsCacheRef.current.set(cacheKey, finalSuggestions)
          
          // Clean cache if it gets too large (keep last 50 searches)
          if (modalSuggestionsCacheRef.current.size > 50) {
            const firstKey = modalSuggestionsCacheRef.current.keys().next().value
            modalSuggestionsCacheRef.current.delete(firstKey)
          }
          
          if (!signal.aborted) {
            setModalTagSuggestions(finalSuggestions)
            setShowModalNoResults(finalSuggestions.length === 0)
            setIsModalSearching(false)
          }
          
        } catch (error: any) {
          if (error.name !== 'AbortError' && !signal.aborted) {
            console.error('Modal search suggestions error:', error)
            setModalTagSuggestions([])
            setShowModalNoResults(true)
            setIsModalSearching(false)
          }
        }
      } else {
        setModalTagSuggestions([])
        setShowModalNoResults(false)
        setIsModalSearching(false)
      }
    }

    // Optimal debounce: 400ms to prevent API spam
    const debounceTimer = setTimeout(fetchModalTagSuggestions, 400)
    return () => {
      clearTimeout(debounceTimer)
      // Cancel any pending request when component unmounts or search changes
      if (modalAbortControllerRef.current) {
        modalAbortControllerRef.current.abort()
      }
    }
  }, [modalSearchTerm, selectedSource.id])

  // Add tag to selected tags
  const addTag = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      setSelectedTags([...selectedTags, tag])
    }
    setModalSearchTerm('')
    setModalTagSuggestions([])
    setShowModalNoResults(false)
  }

  // Remove tag from selected tags
  const removeTag = (tagToRemove: string) => {
    setSelectedTags(selectedTags.filter(tag => tag !== tagToRemove))
  }

  // Execute search with selected tags
  const executeModalSearch = () => {
    setIsSearchModalOpen(false)
    if (selectedTags.length > 0) {
      const searchQuery = selectedTags.join(' ')
      const params = new URLSearchParams({
        q: searchQuery,
        source: selectedSource.id
      })

      // Add filter parameters if they're not default values
      if (filters.sort !== 'Sort') {
        const sortOption = SORT_OPTIONS.find(opt => opt.id === filters.sort)
        if (sortOption?.apiValue) {
          params.append('sort', sortOption.apiValue)
        }
      }

      if (filters.rating !== 'Rating') {
        const ratingOption = RATING_OPTIONS.find(opt => opt.id === filters.rating)
        if (ratingOption?.apiValue) {
          params.append('rating', ratingOption.apiValue)
        }
      }

      if (filters.score !== 'Score') {
        const scoreOption = SCORE_OPTIONS.find(opt => opt.id === filters.score)
        if (scoreOption?.apiValue) {
          params.append('score', scoreOption.apiValue)
        }
      }

      router.push(`/search?${params.toString()}`)
    } else {
      // If no tags selected, redirect to home page
      router.push('/')
    }
  }

  // Infinite scroll with debouncing
  const lastPostElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        // Clear existing timer to prevent multiple rapid triggers
        if (scrollDebounceTimer.current) {
          clearTimeout(scrollDebounceTimer.current)
        }
        
        // Debounce the load more posts action by 500ms
        scrollDebounceTimer.current = setTimeout(() => {
          // Double-check conditions before loading (state might have changed)
          if (!loading && hasMore) {
            setPage(prevPage => {
              const nextPage = prevPage + 1
              if (isRecentMode && !query) {
                loadRecentPosts(nextPage)
              } else {
                loadPosts(nextPage)
              }
              return nextPage
            })
          }
        }, 500) // 500ms debounce to prevent rapid scroll triggers
      }
    })
    if (node) observer.current.observe(node)
  }, [loading, hasMore, loadPosts, loadRecentPosts, isRecentMode, query])

  // Cleanup timers and abort controllers on unmount
  useEffect(() => {
    return () => {
      if (scrollDebounceTimer.current) {
        clearTimeout(scrollDebounceTimer.current)
      }
      if (loadPostsAbortControllerRef.current) {
        loadPostsAbortControllerRef.current.abort()
      }
      if (loadRecentPostsAbortControllerRef.current) {
        loadRecentPostsAbortControllerRef.current.abort()
      }
      if (modalAbortControllerRef.current) {
        modalAbortControllerRef.current.abort()
      }
    }
  }, [])

  // Auto-reload posts when filters change (but not on initial load or in recent mode)
  useEffect(() => {
    if (query && hasInitialLoad && !isRecentMode) {
      setPosts([])
      setPage(1)
      setHasMore(true)
      loadPosts(1, true)
    }
  }, [filters])
  
  // Mark initial load as complete
  useEffect(() => {
    if (posts.length > 0 && !hasInitialLoad) {
      setHasInitialLoad(true)
    }
  }, [posts.length, hasInitialLoad])

  // Calculate post height based on aspect ratio (memoized for performance)
  const calculateHeight = useCallback((originalWidth: number, originalHeight: number) => {
    const targetWidth = 720
    return Math.round((originalHeight * targetWidth) / originalWidth)
  }, [])

  // Post action functions (memoized for performance)
  const handleBookmark = useCallback(async (post: Post) => {
    // Check if user is authenticated
    if (!isAuthenticated || !user || !tokens) {
      setShowUnauthenticatedModal(true)
      return
    }

    try {
      const token = tokens.accessToken

      if (!token) {
        console.error('No access token found')
        setShowUnauthenticatedModal(true)
        return
      }

      // Prepare tags data - handle different APIs correctly
      const tagsData: any = {}
      
      if (post.tag_categories) {
        // E621/Danbooru style with categorized tags
        tagsData.tag_string_general = post.tag_categories.general?.join(' ') || ''
        tagsData.tag_string_artist = post.tag_categories.artist?.join(' ') || ''
        tagsData.tag_string_character = post.tag_categories.character?.join(' ') || ''
        tagsData.tag_string_copyright = post.tag_categories.copyright?.join(' ') || ''
        tagsData.tag_string_species = post.tag_categories.species?.join(' ') || ''
        tagsData.tag_string_meta = post.tag_categories.meta?.join(' ') || ''
        // For backwards compatibility, also include combined tag_string
        tagsData.tag_string = post.tags?.join(' ') || ''
      } else {
        // Other APIs - all tags go to general
        tagsData.tag_string = post.tags?.join(' ') || ''
        tagsData.tag_string_general = post.tags?.join(' ') || ''
      }

      const requestBody = {
        userId: user.id,
        postId: post.id.toString(),
        sourceApi: selectedSource.id,
        postData: {
          id: post.id,
          file_url: post.file_url,
          preview_url: post.preview_url,
          width: post.width,
          height: post.height,
          file_ext: post.file_ext,
          rating: post.rating,
          source: post.source || selectedSource.id,
          tag_categories: post.tag_categories,
          tags: post.tags,
          ...tagsData
        }
      }

      // Use simple bookmarks API - direct POST
      const bookmarkResponse = await fetch('http://localhost:8081/api/bookmarks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      })

      const responseData = await bookmarkResponse.json()

      if (bookmarkResponse.ok && responseData.success) {
        // Success - show success modal
        const postTitle = post.tags?.slice(0, 3).join(' ') || 'Post'
        setBookmarkedPostTitle(postTitle)
        setShowBookmarkSuccess(true)
      } else if (bookmarkResponse.status === 409) {
        // Show duplicate modal for conflict (post already bookmarked)
        const postTitle = post.tags?.slice(0, 3).join(' ') || 'Post'
        setBookmarkedPostTitle(postTitle)
        setShowBookmarkDuplicate(true)
      } else if (bookmarkResponse.status === 401) {
        // Token expired
        localStorage.removeItem('auth_tokens')
        localStorage.removeItem('auth_user')
        setShowUnauthenticatedModal(true)
        return
      } else {
        console.error('🔖 [FRONTEND] Failed to bookmark post - Status:', bookmarkResponse.status)
        console.error('🔖 [FRONTEND] Error details:', responseData)
      }

    } catch (error) {
      console.error('Error bookmarking post:', error)
    }
  }, [isAuthenticated, user, tokens, selectedSource.id])


  const handleDownload = useCallback(async (post: Post) => {
    try {
      // Use backend proxy to bypass CORS
      const filename = 'post_' + post.id + '.' + (post.file_ext || 'jpg')
      const downloadUrl = `/api/gallery/download?url=${encodeURIComponent(post.file_url)}&filename=${encodeURIComponent(filename)}`
      
      // Create invisible link and trigger download
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = filename
      a.style.display = 'none'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (error) {
      console.error('❌ Error downloading post:', error)
    }
  }, [])

  const handleCopyLink = useCallback((post: Post) => {
    navigator.clipboard.writeText(post.file_url)
    
    // Show toast notification
    setShowCopyToast(true)
    
    // Hide toast after 2 seconds
    setTimeout(() => {
      setShowCopyToast(false)
    }, 2000)
  }, [])

  const handleShare = useCallback((platform: string, post: Post) => {
    const url = encodeURIComponent(post.file_url)
    const text = encodeURIComponent('Check out this post! #post' + post.id)
    
    const shareUrls = {
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + url,
      twitter: 'https://twitter.com/intent/tweet?url=' + url + '&text=' + text,
      discord: 'https://discord.com/channels/@me'
    }

    if (platform === 'discord') {
      navigator.clipboard.writeText(post.file_url)
    } else {
      window.open(shareUrls[platform as keyof typeof shareUrls], '_blank', 'width=600,height=400')
    }
    
    setShareDropdownOpen(null)
  }, [])

  // Tag context menu handlers (memoized for performance)
  const handleTagClick = useCallback((event: React.MouseEvent, postId: string, tag: string) => {
    event.preventDefault()
    event.stopPropagation()
    
    setTagContextMenu({
      postId,
      tag,
      tagElement: event.currentTarget as HTMLElement
    })
  }, [])

  const handleTagAction = useCallback((action: 'add' | 'new' | 'remove', tag: string) => {
    const currentTags = query.split(' ').filter(Boolean)
    
    if (action === 'add') {
      // Add to current search (no auto-search)
      if (!currentTags.includes(tag)) {
        const newQuery = [...currentTags, tag].join(' ')
        const params = new URLSearchParams(searchParams.toString())
        params.set('q', newQuery)
        router.replace(`/search?${params.toString()}`)
      }
    } else if (action === 'new') {
      // Start new search (auto-search immediately)
      const params = new URLSearchParams()
      params.set('q', tag)
      params.set('source', selectedSource.id)
      router.push(`/search?${params.toString()}`)
    } else if (action === 'remove') {
      // Remove from current search (no auto-search)
      if (currentTags.includes(tag)) {
        const newQuery = currentTags.filter(t => t !== tag).join(' ')
        const params = new URLSearchParams(searchParams.toString())
        if (newQuery) {
          params.set('q', newQuery)
        } else {
          params.delete('q')
        }
        router.replace(`/search?${params.toString()}`)
      }
    }
    
    setTagContextMenu(null)
    setTagsMenuOpen(null)
    setMenuPosition(null)
  }, [query, searchParams, selectedSource.id, router])

  const isTagInCurrentSearch = useCallback((tag: string) => {
    const currentTags = query.split(' ').filter(Boolean)
    return currentTags.includes(tag)
  }, [query])

  const handleCopyArtists = useCallback((artists: string[]) => {
    const artistsText = artists.join(', ')
    navigator.clipboard.writeText(artistsText)
    
    setShowArtistCopyToast(true)
    setTimeout(() => {
      setShowArtistCopyToast(false)
    }, 2000)
  }, [])

  // Bookmark modal handlers
  const handleUnauthenticatedLogin = useCallback(() => {
    setShowUnauthenticatedModal(false)
    // Redirect to home page with login parameter for AppLayout to handle
    router.push('/?login=true')
  }, [router])

  const handleUnauthenticatedRegister = useCallback(() => {
    setShowUnauthenticatedModal(false)
    // Redirect to home page with register parameter for AppLayout to handle
    router.push('/?register=true')
  }, [router])

  return (
    <AppLayout isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen}>
      <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
        <Header isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      
      {/* Content with blur effect when menu or modal is open */}
      <div className={`transition-all duration-500 ease-in-out ${
        isMenuOpen ? 'blur-sm ml-80 pointer-events-none select-none' : ''
      } ${
        isSearchModalOpen ? 'blur-sm pointer-events-none select-none' : ''
      }`}>
        {/* Header Section */}
        <div className="flex justify-center pt-8 pb-6">
          <div className="w-[720px]">
            {/* Logo Icon */}
            <div className="flex justify-center mb-6">
              <a href="/" className="block">
                <img src="/mommy.png" alt="Mommy's Place Logo" className="w-12 h-12 object-contain cursor-pointer hover:opacity-80 transition-opacity" />
              </a>
            </div>

            {/* Source Selector and Search Icon Row */}
            <div className="flex justify-between items-center mb-8">
              {/* Source Selector */}
              <div ref={dropdownRef} className="relative w-[200px]">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full h-[44px] bg-dark-card border border-dark-hover px-4 pr-12 text-text-primary font-light focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue/50 transition-all duration-200 hover:bg-dark-hover flex items-center gap-3 relative"
              >
                {selectedSource.isIcon ? (
                  <img 
                    src={selectedSource.logo} 
                    alt={selectedSource.name}
                    className="w-4 h-4 object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const currentSrc = target.src;
                      
                      // Try fallback favicon first
                      if (selectedSource.fallback && !currentSrc.includes(selectedSource.fallback) && selectedSource.fallback !== selectedSource.logo) {
                        target.src = selectedSource.fallback;
                        return;
                      }
                      
                      // If fallback also fails, show text
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = '';
                        const span = document.createElement('span');
                        span.className = 'text-xs font-bold text-text-primary w-4 h-4 flex items-center justify-center';
                        span.textContent = selectedSource.id.slice(0,2).toUpperCase();
                        parent.appendChild(span);
                      }
                    }}
                  />
                ) : (
                  <span className="text-xs font-bold text-text-primary">
                    {selectedSource.logo}
                  </span>
                )}
                <span className="text-sm">{selectedSource.name}</span>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute top-full left-0 w-full bg-dark-card border border-dark-hover z-50 max-h-80 overflow-y-auto">
                  <div className="py-2">
                    {sources.map((source) => (
                      <button
                        key={source.id}
                        onClick={() => {
                          setSelectedSource(source)
                          setIsDropdownOpen(false)
                          
                          // Update URL with new source and reset posts
                          const params = new URLSearchParams(searchParams.toString())
                          params.set('source', source.id)
                          
                          // Reset page and posts when source changes
                          setPage(1)
                          setPosts([])
                          setHasMore(true)
                          
                          router.replace(`/search?${params.toString()}`)
                        }}
                        className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-dark-hover transition-all duration-200 ${
                          selectedSource.id === source.id ? 'bg-dark-hover' : ''
                        }`}
                      >
                        <div className={`w-6 h-6 ${source.color} flex items-center justify-center text-xs font-bold text-white p-1`}>
                          {source.isIcon ? (
                            <img 
                              src={source.logo} 
                              alt={source.name}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                const currentSrc = target.src;
                                
                                // Try fallback favicon first
                                if (source.fallback && !currentSrc.includes(source.fallback) && source.fallback !== source.logo) {
                                  target.src = source.fallback;
                                  return;
                                }
                                
                                // If fallback also fails, show text
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent) {
                                  parent.innerHTML = '';
                                  const span = document.createElement('span');
                                  span.className = 'text-xs font-bold text-white';
                                  span.textContent = source.id.slice(0,2).toUpperCase();
                                  parent.appendChild(span);
                                }
                              }}
                            />
                          ) : (
                            source.logo
                          )}
                        </div>
                        <span className="text-text-primary text-sm font-light flex-1 text-left">
                          {source.name}
                        </span>
                        {source.premium && (
                          <span className="bg-brand-purple px-2 py-1 text-xs font-medium text-white">
                            Premium
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Search Icon */}
            <button
              onClick={() => setIsSearchModalOpen(true)}
              className="p-2 hover:bg-white/10 transition-all duration-200 rounded-full group"
            >
              <svg className="w-6 h-6 text-white group-hover:text-brand-blue transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>

            {/* Title */}
            <div className="w-full text-left mb-8">
              <h1 className="text-3xl font-medium mb-2 text-text-primary">
                {isRecentMode && !query ? 'Posts Recientes' : 'Posts'}
              </h1>
              <p className="text-text-muted text-lg font-light">
                {isRecentMode && !query ? `Contenido más reciente de ${selectedSource.name}` : query}
              </p>
            </div>
          </div>
        </div>

        {/* Posts Grid */}
        <div className="flex justify-center">
          <div className="w-[720px] space-y-6 px-4 pb-8">
            {posts.map((post, index) => {
              const fileExt = (post.file_ext || '').toLowerCase()
              const isVideo = ['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(fileExt)
              const isGif = fileExt === 'gif'
              const height = calculateHeight(post.width, post.height)
              
              return (
                <div 
                  key={`${post.id}-${index}`}
                  ref={index === posts.length - 1 ? lastPostElementRef : null}
                  className="bg-dark-card border border-dark-hover overflow-hidden hover:border-brand-blue/50 transition-all duration-200"
                  style={{ width: '720px' }}
                >
                  {/* Post Media */}
                  <div className="relative" style={{ height: `${height}px` }}>
                  {isVideo ? (
                    <video
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
                      poster={post.preview_url !== post.file_url ? getProxiedImageUrl(post.preview_url, post.source) : undefined}
                      onError={(e) => {
                        const target = e.target as HTMLVideoElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = `<div class="w-full h-full bg-dark-hover flex items-center justify-center text-text-muted">
                            <div class="text-center">
                              <svg class="w-12 h-12 mx-auto mb-2 text-text-muted" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z"/>
                              </svg>
                              <p>Video no disponible</p>
                              <p class="text-xs mt-1">${fileExt.toUpperCase()}</p>
                            </div>
                          </div>`;
                        }
                      }}
                    >
                      <source 
                        src={getProxiedImageUrl(post.file_url, post.source)} 
                        type={`video/${fileExt === 'mov' ? 'quicktime' : fileExt}`} 
                      />
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <img
                      src={getProxiedImageUrl(post.file_url || post.preview_url, post.source)}
                      alt={`Post ${post.id}`}
                      className={`w-full h-full object-cover ${isGif ? 'gif-content' : ''}`}
                      loading="lazy"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        
                        // Final fallback: show placeholder
                        target.src = `data:image/svg+xml;base64,${btoa(`
                          <svg width="720" height="400" viewBox="0 0 720 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect width="720" height="400" fill="#333"/>
                            <circle cx="360" cy="180" r="30" fill="#555"/>
                            <path d="M345 170 L375 170 M345 180 L375 180 M360 190 L360 210" stroke="#888" stroke-width="2"/>
                            <text x="360" y="240" text-anchor="middle" fill="#999" font-size="14">
                              ${isGif ? 'GIF' : 'Image'} Not Available
                            </text>
                            <text x="360" y="260" text-anchor="middle" fill="#666" font-size="12">
                              ${fileExt.toUpperCase()} · ${post.width}x${post.height}
                            </text>
                          </svg>
                        `)}`;
                      }}
                    />
                  )}
                  </div>

                  {/* Post Action Buttons - Matching imagen12 design */}
                  <div className="flex items-center justify-between px-3 py-2 bg-black/90 border-t border-gray-800">
                    <div className="flex items-center gap-1">
                      {/* Bookmark Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          try {
                            handleBookmark(post)
                          } catch (error) {
                            console.error('🔖 Error in handleBookmark:', error)
                          }
                        }}
                        className="p-2 hover:bg-gray-800 transition-colors group"
                        title="Bookmark"
                      >
                        <svg className="w-4 h-4 text-gray-300 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth={2}/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 11l3 3 8-8" />
                        </svg>
                      </button>

                      {/* Download Button */}
                      <button
                        onClick={() => handleDownload(post)}
                        className="p-2 hover:bg-gray-800 transition-colors group"
                        title="Download"
                      >
                        <svg className="w-4 h-4 text-gray-300 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 10l5 5 5-5" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15V3" />
                        </svg>
                      </button>

                      {/* Copy Link Button */}
                      <button
                        onClick={() => handleCopyLink(post)}
                        className="p-2 hover:bg-gray-800 transition-colors group"
                        title="Copy Link"
                      >
                        <svg className="w-4 h-4 text-gray-300 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                      </button>

                      {/* Share Button */}
                      <div className="relative">
                        <button
                          onClick={() => setShareDropdownOpen(shareDropdownOpen === post.id ? null : post.id)}
                          className="p-2 hover:bg-gray-800 transition-colors group"
                          title="Share"
                        >
                          <svg className="w-4 h-4 text-gray-300 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                          </svg>
                        </button>

                        {shareDropdownOpen === post.id && (
                          <div className="absolute bottom-full left-0 mb-2 bg-black/90 border border-gray-700 rounded shadow-lg z-50 min-w-[140px]">
                            <button
                              onClick={() => handleShare('facebook', post)}
                              className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                            >
                              <svg className="w-3 h-3 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                              </svg>
                              Facebook
                            </button>
                            <button
                              onClick={() => handleShare('twitter', post)}
                              className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                            >
                              <svg className="w-3 h-3 text-sky-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                              </svg>
                              X
                            </button>
                            <button
                              onClick={() => handleShare('discord', post)}
                              className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
                            >
                              <svg className="w-3 h-3 text-indigo-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.9616-.6067 3.9502-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419-.0190 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9460 2.4189-2.1569 2.4189Z"/>
                              </svg>
                              Discord
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tags Button - Right side */}
                    <div className="relative">
                      <button
                        onClick={() => setTagsMenuOpen(tagsMenuOpen === post.id ? null : post.id)}
                        className="px-2 py-1 hover:bg-gray-800 text-gray-300 hover:text-white text-sm transition-colors flex items-center gap-1"
                        title="View Tags"
                      >
                        <span>Tags</span>
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

{tagsMenuOpen === post.id && (
                        <div ref={tagsContainerRef} className="absolute bottom-full right-0 mb-2 bg-black/95 backdrop-blur-md border border-gray-600 rounded-lg shadow-2xl z-[9999] min-w-[420px] max-w-[600px] p-5 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                          {/* Show categorized tags if available (E621, Danbooru) */}
                          {post.tag_categories ? (
                            <div className="space-y-5">
                              {/* Artist Section */}
                              {post.tag_categories.artist && post.tag_categories.artist.length > 0 && (
                                <div className="space-y-3">
                                  <h3 className="text-white text-sm font-semibold mb-3 flex items-center justify-between border-b border-gray-700 pb-2">
                                    <div className="flex items-center gap-2">
                                      <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                                      <span>Artist ({post.tag_categories.artist.length})</span>
                                    </div>
                                    <button
                                      onClick={() => handleCopyArtists(post.tag_categories.artist)}
                                      className="p-1.5 hover:bg-gray-700 transition-colors rounded-md text-gray-400 hover:text-blue-400"
                                      title="Copy all artists"
                                    >
                                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                      </svg>
                                    </button>
                                  </h3>
                                  <div className="flex flex-wrap gap-2">
                                    {post.tag_categories.artist.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-3 py-1.5 bg-blue-500/90 text-blue-50 text-xs font-medium rounded-md hover:bg-blue-500 hover:shadow-md transition-all duration-200 cursor-pointer border border-blue-400/30"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Character Section */}
                              {post.tag_categories.character && post.tag_categories.character.length > 0 && (
                                <div className="space-y-3">
                                  <h3 className="text-white text-sm font-semibold mb-3 flex items-center gap-2 border-b border-gray-700 pb-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                                    <span>Character ({post.tag_categories.character.length})</span>
                                  </h3>
                                  <div className="flex flex-wrap gap-2">
                                    {post.tag_categories.character.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-3 py-1.5 bg-green-500/90 text-green-50 text-xs font-medium rounded-md hover:bg-green-500 hover:shadow-md transition-all duration-200 cursor-pointer border border-green-400/30"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Copyright Section */}
                              {post.tag_categories.copyright && post.tag_categories.copyright.length > 0 && (
                                <div className="space-y-3">
                                  <h3 className="text-white text-sm font-semibold mb-3 flex items-center gap-2 border-b border-gray-700 pb-2">
                                    <div className="w-3 h-3 bg-purple-500 rounded-full shadow-sm"></div>
                                    <span>Copyright ({post.tag_categories.copyright.length})</span>
                                  </h3>
                                  <div className="flex flex-wrap gap-2">
                                    {post.tag_categories.copyright.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-3 py-1.5 bg-purple-500/90 text-purple-50 text-xs font-medium rounded-md hover:bg-purple-500 hover:shadow-md transition-all duration-200 cursor-pointer border border-purple-400/30"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Species Section */}
                              {post.tag_categories.species && post.tag_categories.species.length > 0 && (
                                <div className="space-y-3">
                                  <h3 className="text-white text-sm font-semibold mb-3 flex items-center gap-2 border-b border-gray-700 pb-2">
                                    <div className="w-3 h-3 bg-yellow-500 rounded-full shadow-sm"></div>
                                    <span>Species ({post.tag_categories.species.length})</span>
                                  </h3>
                                  <div className="flex flex-wrap gap-2">
                                    {post.tag_categories.species.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-3 py-1.5 bg-yellow-500/90 text-yellow-50 text-xs font-medium rounded-md hover:bg-yellow-500 hover:shadow-md transition-all duration-200 cursor-pointer border border-yellow-400/30"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* General Section */}
                              {post.tag_categories.general && post.tag_categories.general.length > 0 && (
                                <div className="space-y-3">
                                  <h3 className="text-white text-sm font-semibold mb-3 flex items-center gap-2 border-b border-gray-700 pb-2">
                                    <div className="w-3 h-3 bg-gray-500 rounded-full shadow-sm"></div>
                                    <span>General ({post.tag_categories.general.length})</span>
                                  </h3>
                                  <div className="flex flex-wrap gap-2">
                                    {post.tag_categories.general.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-3 py-1.5 bg-gray-600/90 text-gray-100 text-xs font-medium rounded-md hover:bg-gray-600 hover:shadow-md transition-all duration-200 cursor-pointer border border-gray-500/30"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Meta Section */}
                              {post.tag_categories.meta && post.tag_categories.meta.length > 0 && (
                                <div className="mb-4">
                                  <h3 className="text-white text-sm font-medium mb-2 flex items-center gap-2">
                                    <div className="w-3 h-3 bg-indigo-600 rounded"></div>
                                    Meta
                                  </h3>
                                  <div className="flex flex-wrap gap-1">
                                    {post.tag_categories.meta.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-2 py-1 bg-indigo-700/80 text-indigo-300 text-xs rounded hover:bg-indigo-600 transition-colors cursor-pointer"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Lore Section */}
                              {post.tag_categories.lore && post.tag_categories.lore.length > 0 && (
                                <div className="mb-4">
                                  <h3 className="text-white text-sm font-medium mb-2 flex items-center gap-2">
                                    <div className="w-3 h-3 bg-red-600 rounded"></div>
                                    Lore
                                  </h3>
                                  <div className="flex flex-wrap gap-1">
                                    {post.tag_categories.lore.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-2 py-1 bg-red-700/80 text-red-300 text-xs rounded hover:bg-red-600 transition-colors cursor-pointer"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Meta Section */}
                              {post.tag_categories.meta && post.tag_categories.meta.length > 0 && (
                                <div className="space-y-3">
                                  <h3 className="text-white text-sm font-semibold mb-3 flex items-center gap-2 border-b border-gray-700 pb-2">
                                    <div className="w-3 h-3 bg-indigo-500 rounded-full shadow-sm"></div>
                                    <span>Meta ({post.tag_categories.meta.length})</span>
                                  </h3>
                                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-600 scrollbar-track-gray-800">
                                    {post.tag_categories.meta.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-3 py-1.5 bg-indigo-600/90 text-indigo-50 text-xs font-medium rounded-md hover:bg-indigo-600 hover:shadow-md transition-all duration-200 cursor-pointer border border-indigo-500/30"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Lore Section */}
                              {post.tag_categories.lore && post.tag_categories.lore.length > 0 && (
                                <div className="space-y-3">
                                  <h3 className="text-white text-sm font-semibold mb-3 flex items-center gap-2 border-b border-gray-700 pb-2">
                                    <div className="w-3 h-3 bg-red-500 rounded-full shadow-sm"></div>
                                    <span>Lore ({post.tag_categories.lore.length})</span>
                                  </h3>
                                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-red-600 scrollbar-track-gray-800">
                                    {post.tag_categories.lore.map((tag, tagIndex) => (
                                      <span
                                        key={tagIndex}
                                        className="px-3 py-1.5 bg-red-600/90 text-red-50 text-xs font-medium rounded-md hover:bg-red-600 hover:shadow-md transition-all duration-200 cursor-pointer border border-red-500/30"
                                        onClick={(e) => handleTagClick(e, post.id, tag)}
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            /* Fallback for non-categorized tags (other APIs) */
                            <div className="space-y-3">
                              <h3 className="text-white text-sm font-semibold mb-3 flex items-center gap-2 border-b border-gray-700 pb-2">
                                <div className="w-3 h-3 bg-gray-500 rounded-full shadow-sm"></div>
                                <span>All Tags ({post.tags?.length || 0})</span>
                              </h3>
                              <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                                {post.tags?.map((tag, tagIndex) => (
                                  <span
                                    key={tagIndex}
                                    className="px-3 py-1.5 bg-gray-600/90 text-gray-100 text-xs font-medium rounded-md hover:bg-gray-600 hover:shadow-md transition-all duration-200 cursor-pointer border border-gray-500/30"
                                    onClick={(e) => handleTagClick(e, post.id, tag)}
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Dismiss Button */}
                          <div className="border-t border-gray-600 pt-4 mt-5">
                            <button
                              onClick={() => setTagsMenuOpen(null)}
                              className="w-full py-2.5 text-gray-400 hover:text-white text-sm font-medium transition-colors hover:bg-gray-700/50 rounded-md"
                            >
                              Close Tags Menu
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Loading indicator */}
            {loading && (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-2 border-text-muted border-t-text-primary rounded-full animate-spin"></div>
              </div>
            )}

            {/* No more posts indicator */}
            {!hasMore && posts.length > 0 && (
              <div className="text-center py-8">
                <p className="text-text-muted">No hay más posts para mostrar</p>
              </div>
            )}

            {/* Error message */}
            {errorMessage && (
              <div className="text-center py-16">
                <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <h3 className="text-xl font-medium text-text-primary mb-2">Oops! Algo salió mal</h3>
                <p className="text-text-muted mb-4">{errorMessage}</p>
                <button 
                  onClick={() => {
                    setErrorMessage('')
                    loadPosts(1, true)
                  }}
                  className="px-4 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white rounded transition-colors"
                >
                  Intentar nuevamente
                </button>
              </div>
            )}

            {/* No posts found */}
            {!loading && posts.length === 0 && query && !errorMessage && !isRecentMode && (
              <div className="text-center py-16">
                <svg className="w-16 h-16 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-xl font-medium text-text-primary mb-2">No se encontraron resultados</h3>
                <p className="text-text-muted">Intenta con otros términos de búsqueda en {selectedSource.name}</p>
              </div>
            )}

            {/* No recent posts found */}
            {!loading && posts.length === 0 && isRecentMode && !errorMessage && (
              <div className="text-center py-16">
                <svg className="w-16 h-16 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
                <h3 className="text-xl font-medium text-text-primary mb-2">Explorando contenido reciente</h3>
                <p className="text-text-muted">Cargando los posts más recientes de {selectedSource.name}...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search Modal */}
      {isSearchModalOpen && (
        <>
          {/* Modal Overlay */}
          <div 
            className="fixed inset-0 z-50 bg-black/50"
            onClick={() => setIsSearchModalOpen(false)}
          />
          
          {/* Modal Content */}
          <div className="fixed inset-y-0 right-0 z-50 w-96 bg-dark-bg border-l border-dark-hover">
            <div className="h-full flex flex-col">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-dark-hover">
                <h2 className="text-xl font-medium text-text-primary">Search</h2>
                <button
                  onClick={() => setIsSearchModalOpen(false)}
                  className="p-1 hover:bg-dark-hover transition-colors rounded"
                >
                  <svg className="w-6 h-6 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 p-6 overflow-y-auto">
                {/* Search Input */}
                <div className="mb-6">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search for tags"
                      value={modalSearchTerm}
                      onChange={(e) => setModalSearchTerm(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && modalSearchTerm.trim()) {
                          addTag(modalSearchTerm.trim())
                        }
                      }}
                      className="w-full px-4 py-3 pl-12 bg-dark-card border border-dark-hover text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue/50 transition-all duration-200 rounded-full"
                    />
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                      <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <button className="absolute right-4 top-1/2 transform -translate-y-1/2">
                      <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {/* Tag Suggestions Dropdown */}
                    {(modalTagSuggestions.length > 0 || isModalSearching || showModalNoResults) && modalSearchTerm.length >= 2 && (
                      <div className="absolute top-full left-0 right-0 bg-dark-card border border-dark-hover z-50 max-h-64 overflow-y-auto rounded mt-1">
                        {isModalSearching ? (
                          <div className="px-4 py-3 flex items-center gap-3">
                            <div className="w-4 h-4 border-2 border-text-muted border-t-text-primary rounded-full animate-spin"></div>
                            <span className="text-text-muted text-sm">Buscando...</span>
                          </div>
                        ) : showModalNoResults ? (
                          <div className="px-4 py-3 text-center">
                            <div className="flex flex-col items-center gap-2">
                              <svg className="w-6 h-6 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              <div className="text-center">
                                <p className="text-text-muted text-sm font-medium">Sin resultados</p>
                                <p className="text-text-secondary text-xs mt-1">
                                  No se encontraron tags en <span className="font-medium">{selectedSource.name}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          modalTagSuggestions.map((suggestion, index) => (
                            <button
                              key={index}
                              onClick={() => addTag(suggestion.tag)}
                              className="w-full px-4 py-2 flex items-center justify-between hover:bg-dark-hover transition-all duration-200 text-left"
                            >
                              <span className="text-text-primary text-sm font-light">
                                {suggestion.tag}
                              </span>
                              <span className="text-text-muted text-xs">
                                {suggestion.count > 1000 ? Math.floor(suggestion.count / 1000) + 'k' : suggestion.count}
                              </span>
                            </button>
                          ))
                        )}
                        
                        {/* Custom scrollbar - only show when there are actual results */}
                        {!isModalSearching && !showModalNoResults && modalTagSuggestions.length > 3 && (
                          <div className="absolute right-1 top-1 bottom-1 w-1 bg-dark-hover">
                            <div className="w-full h-8 bg-text-muted opacity-50"></div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Advanced Filter Dropdowns */}
                <div className="flex gap-3 mb-8 flex-wrap">
                  {/* Sort Dropdown */}
                  <div className="relative">
                    <button 
                      onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                      className="flex items-center gap-2 px-4 py-2 bg-dark-card border border-dark-hover text-text-primary hover:bg-dark-hover transition-colors rounded"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                      </svg>
                      <span>{filters.sort}</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {sortDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 bg-dark-card border border-dark-hover rounded shadow-lg z-50 min-w-[140px]">
                        {SORT_OPTIONS.map((option) => (
                          <button
                            key={option.id}
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              dispatch({ type: 'SET_SORT', payload: option.id })
                              setSortDropdownOpen(false)
                            }}
                            className={`w-full px-4 py-2 text-left hover:bg-dark-hover transition-colors ${
                              filters.sort === option.id ? 'bg-dark-hover text-brand-blue' : 'text-text-primary'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Rating Dropdown */}
                  <div className="relative">
                    <button 
                      onClick={() => setRatingDropdownOpen(!ratingDropdownOpen)}
                      className="flex items-center gap-2 px-4 py-2 bg-dark-card border border-dark-hover text-text-primary hover:bg-dark-hover transition-colors rounded"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>{filters.rating}</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {ratingDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 bg-dark-card border border-dark-hover rounded shadow-lg z-50 min-w-[140px]">
                        {RATING_OPTIONS.map((option) => (
                          <button
                            key={option.id}
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              dispatch({ type: 'SET_RATING', payload: option.id })
                              setRatingDropdownOpen(false)
                            }}
                            className={`w-full px-4 py-2 text-left hover:bg-dark-hover transition-colors ${
                              filters.rating === option.id ? 'bg-dark-hover text-brand-blue' : 'text-text-primary'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Score Dropdown */}
                  <div className="relative">
                    <button 
                      onClick={() => setScoreDropdownOpen(!scoreDropdownOpen)}
                      className={`flex items-center gap-2 px-4 py-2 bg-dark-card border border-dark-hover text-text-primary hover:bg-dark-hover transition-colors rounded ${
                        filters.score === 'Score' ? 'opacity-60' : ''
                      }`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      <span>{filters.score}</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {scoreDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 bg-dark-card border border-dark-hover rounded shadow-lg z-50 min-w-[120px] max-h-48 overflow-y-auto">
                        {SCORE_OPTIONS.map((option) => (
                          <button
                            key={option.id}
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              dispatch({ type: 'SET_SCORE', payload: option.id })
                              setScoreDropdownOpen(false)
                            }}
                            className={`w-full px-4 py-2 text-left hover:bg-dark-hover transition-colors ${
                              filters.score === option.id ? 'bg-dark-hover text-brand-blue' : 'text-text-primary'
                            } ${
                              option.id === 'Score' ? 'opacity-60' : ''
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Selected Tags Section */}
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-text-primary mb-4">Selected tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTags.length === 0 ? (
                      <span className="text-text-muted text-sm italic">No tags selected</span>
                    ) : (
                      selectedTags.map((tag, index) => (
                        <span key={index} className="inline-flex items-center gap-2 px-3 py-1 bg-dark-card border border-dark-hover text-text-primary rounded">
                          {tag}
                          <button 
                            onClick={() => removeTag(tag)}
                            className="hover:text-red-400 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Note Section */}
                <div className="text-sm text-text-muted space-y-1">
                  <p className="font-medium">Note:</p>
                  <p>To remove a tag, click on its name</p>
                  <p>To exclude search results with a specific tag, click the block icon next to it</p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-dark-hover">
                <button 
                  onClick={executeModalSearch}
                  className="w-full py-3 bg-brand-blue hover:bg-brand-blue/80 text-white font-medium transition-colors rounded-full"
                >
                  {selectedTags.length > 0 ? 'Search' : 'Go to Home'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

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
              <span className="text-white font-medium">Link copied to clipboard</span>
            </div>
          </div>
        </div>
      )}

      {/* Artist Copy Toast Notification */}
      {showArtistCopyToast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          {/* Blur background */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
          
          {/* Toast message */}
          <div className="relative bg-black/90 backdrop-blur-md border border-gray-700 rounded-lg px-6 py-3 shadow-xl animate-pulse">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="text-white font-medium">Artists copied to clipboard</span>
            </div>
          </div>
        </div>
      )}

      {/* Tag Context Menu */}
      {tagContextMenu && menuPosition && (
        <div 
          className="fixed z-50 bg-black/90 backdrop-blur-md border border-gray-700 rounded-lg shadow-xl min-w-[160px] tag-context-menu"
          style={{
            left: `${menuPosition.x}px`,
            top: `${menuPosition.y}px`,
            transform: 'translateY(-100%)'
          }}
        >
          <div className="p-1">
            <button
              onClick={() => handleTagAction('add', tagContextMenu.tag)}
              className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
            >
              <svg className="w-3 h-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add to search
            </button>
            
            <button
              onClick={() => handleTagAction('new', tagContextMenu.tag)}
              className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
            >
              <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              New search
            </button>
            
            {isTagInCurrentSearch(tagContextMenu.tag) && (
              <button
                onClick={() => handleTagAction('remove', tagContextMenu.tag)}
                className="w-full px-3 py-2 text-left hover:bg-gray-800 transition-colors text-gray-300 hover:text-white text-sm flex items-center gap-2"
              >
                <svg className="w-3 h-3 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
                Remove from search
              </button>
            )}
          </div>
        </div>
      )}

      {/* Scroll to Top Button */}
      {showScrollToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-dark-card/80 backdrop-blur-md border border-dark-hover hover:border-brand-blue/50 rounded-full flex items-center justify-center transition-all duration-300 hover:bg-brand-blue/20 hover:scale-110 group shadow-lg"
          aria-label="Scroll to top"
        >
          <svg 
            className="w-6 h-6 text-text-secondary group-hover:text-brand-blue transition-colors duration-300" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
      )}
      </main>

      {/* Bookmark Modals */}
      <UnauthenticatedModal
        isOpen={showUnauthenticatedModal}
        onClose={() => setShowUnauthenticatedModal(false)}
        onLogin={handleUnauthenticatedLogin}
        onRegister={handleUnauthenticatedRegister}
      />

      <BookmarkSuccessModal
        isOpen={showBookmarkSuccess}
        onClose={() => setShowBookmarkSuccess(false)}
        postTitle={bookmarkedPostTitle}
      />

      <BookmarkDuplicateModal
        isOpen={showBookmarkDuplicate}
        onClose={() => setShowBookmarkDuplicate(false)}
        postTitle={bookmarkedPostTitle}
      />
    </AppLayout>
  )
}
