'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface HistoryItem {
  id: string
  domain: string
  tags: string
  page?: number
  timestamp: number
  source: string
  filters?: {
    rating?: string
    sort?: string
    score?: string
  }
}

interface SearchHistoryProps {
  onSearch?: (item: HistoryItem) => void
}

export default function SearchHistory({ onSearch }: SearchHistoryProps) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [showAll, setShowAll] = useState(false)
  const router = useRouter()

  // Cargar historial desde localStorage al montar el componente
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory')
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory)
        setHistory(parsed)
      } catch (error) {
        console.error('Error parsing search history:', error)
      }
    }
  }, [])

  // Función para formatear tiempo relativo
  const getRelativeTime = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} minutes ago`
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
    return new Date(timestamp).toLocaleDateString()
  }

  // Función para eliminar item del historial
  const removeHistoryItem = (id: string) => {
    const newHistory = history.filter(item => item.id !== id)
    setHistory(newHistory)
    localStorage.setItem('searchHistory', JSON.stringify(newHistory))
  }

  // Función para limpiar todo el historial
  const clearAllHistory = () => {
    setHistory([])
    localStorage.removeItem('searchHistory')
  }

  // Función para manejar click en item del historial
  const handleHistoryClick = (item: HistoryItem) => {
    const params = new URLSearchParams()
    
    if (item.tags) {
      params.set('q', item.tags) // Usar 'q' en lugar de 'tags' para consistencia
    }
    
    if (item.source) {
      params.set('source', item.source)
    }
    
    if (item.page && item.page > 1) {
      params.set('page', item.page.toString())
    }
    
    if (item.filters) {
      if (item.filters.rating) params.set('rating', item.filters.rating)
      if (item.filters.sort) params.set('sort', item.filters.sort)
      if (item.filters.score) params.set('score', item.filters.score)
    }

    const searchUrl = `/search${params.toString() ? `?${params.toString()}` : ''}`
    router.push(searchUrl)
  }

  if (history.length === 0) {
    return null // No mostrar si no hay historial
  }

  const displayedHistory = showAll ? history : history.slice(0, 3)
  const hasMore = history.length > 3

  return (
    <div className="mb-12">
      <div className="flex justify-center">
        <div className="w-[628px]">
          <h2 className="text-2xl font-medium mb-2 text-text-primary">History</h2>
          <p className="text-text-muted mb-8 font-light">Continue where you left off</p>
          
          <div className="relative">
            {displayedHistory.map((item, index) => (
              <div key={item.id} className="relative flex items-start group">
                {/* Timeline dot and line */}
                <div className="flex flex-col items-center mr-4 pt-1">
                  <div className="w-2 h-2 bg-text-muted rounded-full flex-shrink-0"></div>
                  {index < displayedHistory.length - 1 && (
                    <div className="w-px h-12 bg-text-muted/30 mt-2"></div>
                  )}
                </div>
                
                {/* Content */}
                <div 
                  className="flex-1 min-h-[3rem] cursor-pointer hover:bg-dark-hover/30 -ml-2 pl-2 pr-12 py-2 rounded-lg transition-colors duration-200"
                  onClick={() => handleHistoryClick(item)}
                >
                  <div className="space-y-1">
                    <p className="text-text-secondary text-sm">
                      <span className="text-text-primary">Domain:</span> {item.domain}
                    </p>
                    {item.page && item.page > 1 && (
                      <p className="text-text-secondary text-sm">
                        <span className="text-text-primary">Page:</span> {item.page}
                      </p>
                    )}
                    <p className="text-text-secondary text-sm">
                      <span className="text-text-primary">Tags:</span> {item.tags || 'No tags'}
                    </p>
                  </div>
                </div>
                
                {/* Timestamp and delete button */}
                <div className="absolute right-0 top-2 flex items-center space-x-3">
                  <span className="text-text-muted text-xs">
                    {getRelativeTime(item.timestamp)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeHistoryItem(item.id)
                    }}
                    className="w-6 h-6 flex items-center justify-center text-text-muted hover:text-text-primary transition-colors duration-200 opacity-0 group-hover:opacity-100"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
            
            {/* Gradient fade effect when not showing all */}
            {!showAll && hasMore && (
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-dark-bg to-transparent pointer-events-none"></div>
            )}
          </div>
          
          {/* Show more button */}
          {hasMore && (
            <div className="flex justify-center items-center gap-3 mt-6">
              <button
                onClick={() => setShowAll(!showAll)}
                className="px-6 py-2 bg-dark-hover hover:bg-dark-card text-text-primary rounded-lg transition-colors duration-200 text-sm font-medium"
              >
                {showAll ? 'Show less' : 'Show more'}
              </button>
              
              {/* Clear history button - only show when showing all */}
              {showAll && (
                <button
                  onClick={clearAllHistory}
                  className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 rounded-lg transition-colors duration-200 text-sm font-medium border border-red-600/30 hover:border-red-600/50"
                >
                  Clear History
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Hook para agregar items al historial
export const useSearchHistory = () => {
  const addToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: Date.now().toString(),
      timestamp: Date.now()
    }

    const savedHistory = localStorage.getItem('searchHistory')
    let history: HistoryItem[] = []
    
    if (savedHistory) {
      try {
        history = JSON.parse(savedHistory)
      } catch (error) {
        console.error('Error parsing search history:', error)
      }
    }

    // Evitar duplicados basándose en domain, tags y source
    const isDuplicate = history.some(h => 
      h.domain === newItem.domain && 
      h.tags === newItem.tags && 
      h.source === newItem.source
    )

    if (!isDuplicate) {
      // Mantener solo los últimos 10 items
      const newHistory = [newItem, ...history].slice(0, 10)
      localStorage.setItem('searchHistory', JSON.stringify(newHistory))
    }
  }

  return { addToHistory }
}