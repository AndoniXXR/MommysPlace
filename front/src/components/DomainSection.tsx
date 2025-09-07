'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface Category {
  name: string
  tag: string
  image: string | null
}

interface Domain {
  name: string
  displayName: string
  icon: string
  isIcon?: boolean
  categories: Category[]
}

interface PostData {
  id: string
  file_url: string
  sample_url?: string
  preview_url: string
  tags: string[]
}

interface DomainSectionProps {
  domain: Domain
}

// Global cache to prevent duplicate requests across components
const globalCache = new Map<string, Promise<PostData | null>>()

export default function DomainSection({ domain }: DomainSectionProps) {
  const [categoryPosts, setCategoryPosts] = useState<{[key: string]: PostData[]}>({})
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const handleCategoryClick = (category: Category) => {
    // Create URL parameters for the search page
    const params = new URLSearchParams()
    params.set('source', domain.name)
    if (category.tag) {
      params.set('q', category.tag)
    }
    
    // Navigate to search page with the parameters
    router.push(`/search?${params.toString()}`)
  }

  useEffect(() => {
    const fetchCategoryPosts = async () => {
      const newCategoryPosts: {[key: string]: PostData[]} = {}
      const usedPostIds = new Set<string>() // Track used post IDs to avoid duplicates
      
      for (const category of domain.categories) {
        try {
          // Add timestamp to get fresh data on page reload
          const timestamp = Date.now()
          const url = category.tag 
            ? `http://localhost:8081/api/gallery/${domain.name}/feed?tags=${encodeURIComponent(category.tag)}&limit=5&t=${timestamp}`
            : `http://localhost:8081/api/gallery/${domain.name}/feed?limit=5&t=${timestamp}`
          
          // Create cache key for this specific request (include tag to avoid cross-contamination)
          const cacheKey = `${domain.name}-${category.tag || 'general'}-${category.name}-${Math.floor(timestamp / 300000)}` // Cache per 5 minutes
          
          // Check if request is already in progress or cached
          let requestPromise = globalCache.get(cacheKey)
          
          if (!requestPromise) {
            // Create new request promise and cache it
            requestPromise = fetch(url).then(async response => {
              if (response.ok) {
                const data = await response.json()
                if (data.success && data.data && data.data.length > 0) {
                  return data.data // Return all posts, not just the first one
                }
              }
              return []
            }).catch(error => {
              console.error(`Error fetching ${category.name} for ${domain.name}:`, error)
              return []
            })
            
            globalCache.set(cacheKey, requestPromise)
            
            // Clean up cache after 10 minutes
            setTimeout(() => {
              globalCache.delete(cacheKey)
            }, 600000)
          }
          
          const posts = await requestPromise as PostData[]
          
          // Find a unique post that hasn't been used yet
          const uniquePost = posts.find(post => !usedPostIds.has(post.id))
          
          if (uniquePost) {
            usedPostIds.add(uniquePost.id)
            newCategoryPosts[category.name] = [uniquePost]
          } else {
            // If no unique post found, use the first available (fallback)
            newCategoryPosts[category.name] = posts.length > 0 ? [posts[0]] : []
          }
          
        } catch (error) {
          console.error(`Error fetching ${category.name} for ${domain.name}:`, error)
          newCategoryPosts[category.name] = []
        }
      }
      
      setCategoryPosts(newCategoryPosts)
      setLoading(false)
    }

    fetchCategoryPosts()
  }, [domain])

  return (
    <div className="mb-10 flex justify-center">
      <div className="w-[870px]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-7 h-7 bg-dark-card border border-dark-hover flex items-center justify-center text-sm font-medium text-text-secondary p-1">
            {domain.isIcon ? (
              <img 
                src={domain.icon} 
                alt={domain.displayName}
                className="w-full h-full object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = '<span class="text-sm font-medium text-text-secondary">' + domain.name.slice(0,2).toUpperCase() + '</span>';
                  }
                }}
              />
            ) : (
              domain.icon
            )}
          </div>
          <h3 className="text-lg font-medium text-text-primary">{domain.displayName}</h3>
        </div>

        <div className="flex justify-between gap-2">
          {domain.categories.map((category, index) => {
            const posts = categoryPosts[category.name] || []
            const post = posts[0]
            
            return (
              <div
                key={index}
                className="group cursor-pointer card-hover flex-shrink-0"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => handleCategoryClick(category)}
              >
                <div className="w-[170px] h-[245px] bg-dark-card overflow-hidden mb-2 relative border border-dark-hover">
                  {loading ? (
                    <div 
                      className={`w-full h-full bg-gradient-to-br ${
                        index % 6 === 0 ? 'from-purple-700 via-purple-600 to-blue-700' :
                        index % 6 === 1 ? 'from-blue-700 via-blue-600 to-indigo-700' :
                        index % 6 === 2 ? 'from-indigo-700 via-purple-700 to-pink-700' :
                        index % 6 === 3 ? 'from-pink-700 via-purple-600 to-blue-600' :
                        index % 6 === 4 ? 'from-blue-600 via-indigo-600 to-purple-600' :
                        'from-purple-600 via-blue-600 to-indigo-600'
                      } flex items-center justify-center relative overflow-hidden`}
                    >
                      <div className="absolute inset-0 animate-shimmer opacity-30"></div>
                      <div className="relative z-10 text-center">
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white/80 rounded-full animate-spin mx-auto mb-1"></div>
                        <span className="text-xs text-white/70 font-light">Loading</span>
                      </div>
                    </div>
                  ) : post ? (
                    <div className="w-full h-full relative">
                      <img 
                        src={post.sample_url || post.preview_url} 
                        alt={category.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Try preview_url if sample_url fails
                          if (e.currentTarget.src !== post.preview_url && post.preview_url) {
                            e.currentTarget.src = post.preview_url
                            return
                          }
                          // If both fail, show fallback
                          e.currentTarget.style.display = 'none'
                          const fallback = e.currentTarget.parentElement?.querySelector('.fallback-gradient') as HTMLElement
                          if (fallback) fallback.style.display = 'flex'
                        }}
                      />
                      <div className="fallback-gradient hidden w-full h-full bg-gradient-to-br from-purple-700 via-purple-600 to-blue-700 items-center justify-center absolute inset-0">
                        <span className="text-xs text-white/70 font-light">No preview</span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-700 via-gray-600 to-gray-700 flex items-center justify-center">
                      <span className="text-xs text-white/70 font-light">No content</span>
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="absolute inset-0 border-2 border-brand-blue/0 group-hover:border-brand-blue/50 transition-all duration-300"></div>
                </div>
                
                <p className="text-xs text-text-muted text-center group-hover:text-text-primary transition-all duration-200 font-light">
                  {category.name}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}