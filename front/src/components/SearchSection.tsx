'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

const sources = [
  { id: 'rule34', name: 'rule34.xxx', logo: '/favicons/rule34.ico', color: 'bg-green-600', premium: false, isIcon: true },
  { id: 'gelbooru', name: 'gelbooru.com', logo: '/favicons/gelbooru-final.ico', color: 'bg-blue-600', premium: false, isIcon: true },
  { id: 'paheal', name: 'rule34.paheal.net', logo: '/favicons/paheal-final.ico', color: 'bg-gray-600', premium: false, isIcon: true },
  { id: 'danbooru', name: 'danbooru.donmai.us', logo: '/favicons/danbooru-final.ico', color: 'bg-orange-600', premium: false, isIcon: true },
  { id: 'e621', name: 'e621.net', logo: '/favicons/e621.ico', color: 'bg-blue-500', premium: false, isIcon: true },
  { id: 'e926', name: 'e926.net', logo: '/favicons/e926.ico', color: 'bg-blue-400', premium: false, isIcon: true },
  { id: 'safebooru', name: 'safebooru.org', logo: '/favicons/safebooru-google.ico', color: 'bg-green-500', premium: false, isIcon: true },
  { id: 'tbib', name: 'tbib.org', logo: '/favicons/tbib-google.ico', color: 'bg-gray-500', premium: false, isIcon: true },
  { id: 'xbooru', name: 'xbooru.com', logo: '/favicons/xbooru-final.ico', color: 'bg-red-600', premium: false, isIcon: true },
  { id: 'yande', name: 'yande.re', logo: '/favicons/yande-final.ico', color: 'bg-pink-600', premium: false, isIcon: true }
]


export default function SearchSection() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSource, setSelectedSource] = useState(sources[4])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isTagSuggestionsOpen, setIsTagSuggestionsOpen] = useState(false)
  const [tagSuggestions, setTagSuggestions] = useState<{tag: string, count: number}[]>([])
  const [showNoResults, setShowNoResults] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const tagSuggestionsRef = useRef<HTMLDivElement>(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
      if (tagSuggestionsRef.current && !tagSuggestionsRef.current.contains(event.target as Node) && !searchInputRef.current?.contains(event.target as Node)) {
        setIsTagSuggestionsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Update tag suggestions based on search term and selected source
  useEffect(() => {
    const fetchTagSuggestions = async () => {
      if (searchTerm.length >= 2) { // Start searching after 2 characters
        setIsSearching(true)
        setShowNoResults(false)
        
        try {
          const response = await fetch(`http://localhost:3003/api/discovery/autocomplete/${selectedSource.id}?prefix=${encodeURIComponent(searchTerm)}&limit=8`)
          if (response.ok) {
            const data = await response.json()
            if (data.success && data.data && data.data.length > 0) {
              const suggestions = data.data.map((item: any) => ({
                tag: item.name,
                count: item.contentStats.totalContent || 0
              }))
              setTagSuggestions(suggestions)
              setIsTagSuggestionsOpen(true)
              setShowNoResults(false)
              setIsSearching(false)
            } else {
              // If no results from API, try fuzzy search approach
              await tryFuzzySearch(searchTerm)
            }
          } else {
            await tryFuzzySearch(searchTerm)
          }
        } catch (error) {
          console.error('Error fetching tag suggestions:', error)
          await tryFuzzySearch(searchTerm)
        }
      } else {
        setIsTagSuggestionsOpen(false)
        setTagSuggestions([])
        setShowNoResults(false)
        setIsSearching(false)
      }
    }

    const tryFuzzySearch = async (term: string) => {
      try {
        // Try a broader search approach
        const response = await fetch(`http://localhost:3003/api/gallery/${selectedSource.id}/feed?tags=${encodeURIComponent(term)}&limit=1`)
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data && data.data.length > 0) {
            // If we get results, suggest the exact term
            setTagSuggestions([{
              tag: term,
              count: 1 // Placeholder count
            }])
            setIsTagSuggestionsOpen(true)
            setShowNoResults(false)
            setIsSearching(false)
          } else {
            // No results found anywhere
            setTagSuggestions([])
            setIsTagSuggestionsOpen(true)
            setShowNoResults(true)
            setIsSearching(false)
          }
        } else {
          // API error
          setTagSuggestions([])
          setIsTagSuggestionsOpen(true)
          setShowNoResults(true)
          setIsSearching(false)
        }
      } catch (error) {
        console.error('Error in fuzzy search:', error)
        setTagSuggestions([])
        setIsTagSuggestionsOpen(true)
        setShowNoResults(true)
        setIsSearching(false)
      }
    }

    const debounceTimer = setTimeout(fetchTagSuggestions, 300)
    return () => clearTimeout(debounceTimer)
  }, [searchTerm, selectedSource])

  // Format post count for display
  const formatCount = (count: number) => {
    if (count >= 1000) {
      return Math.floor(count / 1000) + 'k'
    }
    return count.toString()
  }

  // Handle tag selection
  const handleTagSelect = (tag: string) => {
    setSearchTerm(tag)
    setIsTagSuggestionsOpen(false)
  }

  // Handle search submission
  const handleSearch = () => {
    if (searchTerm.trim()) {
      const encodedQuery = encodeURIComponent(searchTerm.trim())
      const encodedSource = encodeURIComponent(selectedSource.id)
      router.push(`/search?q=${encodedQuery}&source=${encodedSource}`)
    }
  }

  // Handle form submission (Enter key)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch()
  }

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSearch()
    }
  }

  return (
    <div className="mb-16 flex flex-col items-center">
      <div className="w-[628px]">
        <h2 className="text-2xl font-medium mb-8 text-text-primary">Search</h2>
        
        <form onSubmit={handleSubmit} className="flex gap-0 w-full h-[36px]">
        {/* Source Selector Dropdown */}
        <div ref={dropdownRef} className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-10 h-9 bg-dark-card border border-dark-hover border-r-0 flex items-center justify-center transition-all duration-300 hover:bg-dark-hover group"
          >
            {selectedSource.isIcon ? (
              <img 
                src={selectedSource.logo} 
                alt={selectedSource.name}
                className="w-4 h-4 object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = '<span class="text-[10px] font-bold text-text-primary group-hover:text-brand-blue">' + selectedSource.id.slice(0,2).toUpperCase() + '</span>';
                  }
                }}
              />
            ) : (
              <span className="text-[10px] font-bold text-text-primary group-hover:text-brand-blue w-5 h-5 flex items-center justify-center">
                {selectedSource.logo}
              </span>
            )}
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 w-64 bg-dark-card border border-dark-hover z-50 max-h-80 overflow-y-auto">
              <div className="py-2">
                {sources.map((source) => (
                  <button
                    key={source.id}
                    onClick={() => {
                      setSelectedSource(source)
                      setIsDropdownOpen(false)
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
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.innerHTML = '<span class="text-xs font-bold text-white">' + source.id.slice(0,2).toUpperCase() + '</span>';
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
                  </button>
                ))}
              </div>
              
              {/* Scrollbar */}
              <div className="absolute right-1 top-2 bottom-2 w-1 bg-dark-hover">
                <div className="w-full h-20 bg-text-muted opacity-50"></div>
              </div>
            </div>
          )}
        </div>
        
        {/* Search Input */}
        <div className="flex-1 relative">
          <input
            ref={searchInputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search for tags: genshin_impact"
            className="w-full h-9 bg-dark-card border border-dark-hover border-r-0 px-4 text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue/50 transition-all duration-200 font-light text-sm"
          />
          
          {/* Tag Suggestions Dropdown */}
          {isTagSuggestionsOpen && (
            <div 
              ref={tagSuggestionsRef}
              className="absolute top-full left-0 right-0 bg-dark-card border border-dark-hover z-50 max-h-64 overflow-y-auto"
            >
              {isSearching ? (
                <div className="px-4 py-3 flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-text-muted border-t-text-primary rounded-full animate-spin"></div>
                  <span className="text-text-muted text-sm">Buscando...</span>
                </div>
              ) : showNoResults ? (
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
                tagSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleTagSelect(suggestion.tag)}
                    className="w-full px-4 py-2 flex items-center justify-between hover:bg-dark-hover transition-all duration-200 text-left"
                  >
                    <span className="text-text-primary text-sm font-light">
                      {suggestion.tag}
                    </span>
                    <span className="text-text-muted text-xs">
                      {formatCount(suggestion.count)}
                    </span>
                  </button>
                ))
              )}
              
              {/* Custom scrollbar - only show when there are actual results */}
              {!isSearching && !showNoResults && tagSuggestions.length > 3 && (
                <div className="absolute right-1 top-1 bottom-1 w-1 bg-dark-hover">
                  <div className="w-full h-8 bg-text-muted opacity-50"></div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Search Button */}
        <button 
          type="submit" 
          onClick={handleSearch}
          className="flex-shrink-0 group"
        >
          <div className="w-9 h-9 bg-dark-hover border border-dark-hover hover:bg-brand-purple hover:border-brand-purple/50 flex items-center justify-center transition-all duration-300 hover:animate-glow">
            <svg className="w-4 h-4 text-text-secondary group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>
        </form>
      </div>
    </div>
  )
}