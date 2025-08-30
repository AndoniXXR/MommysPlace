'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/Header'
import SearchSection from '@/components/SearchSection'
import DomainSection from '@/components/DomainSection'

const domains = [
  {
    name: 'danbooru',
    displayName: 'danbooru.donmai.us',
    icon: 'https://danbooru.donmai.us/favicon.ico',
    isIcon: true,
    categories: [
      { name: 'Latest posts', tag: '', image: null },
      { name: 'Safe content', tag: 'rating:safe', image: null },
      { name: 'Overwatch', tag: 'overwatch', image: null },
      { name: 'Genshin Impact', tag: 'genshin_impact', image: null },
      { name: 'Pokemon', tag: 'pokemon', image: null }
    ]
  },
  {
    name: 'e621',
    displayName: 'e621.net',
    icon: 'https://e621.net/favicon.ico',
    isIcon: true,
    categories: [
      { name: 'Top posts', tag: 'score:>50', image: null },
      { name: 'Trending posts', tag: 'order:rank', image: null },
      { name: 'Pokemon', tag: 'pokemon', image: null },
      { name: 'Furry', tag: 'anthro', image: null },
      { name: 'Dragons', tag: 'dragon', image: null }
    ]
  },
  {
    name: 'xbooru',
    displayName: 'xbooru.com',
    icon: 'https://xbooru.com/favicon.ico',
    isIcon: true,
    categories: [
      { name: 'Top posts', tag: 'score:>10', image: null },
      { name: 'Trending posts', tag: 'sort:score', image: null },
      { name: 'Anime', tag: 'anime', image: null },
      { name: 'Game', tag: 'game_character', image: null },
      { name: 'Original', tag: 'original', image: null }
    ]
  }
]

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Prevent body scrolling when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    // Cleanup function to restore scrolling when component unmounts
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMenuOpen])

  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
      <Header isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      
      {/* Overlay to block interaction and close sidebar when clicked */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Sidebar Menu - Outside of blur effect */}
      {isMenuOpen && (
        <div className="fixed inset-y-0 left-0 z-50 w-80 bg-dark-bg/95 backdrop-blur-lg animate-gradient-y">
          <div className="h-full flex flex-col">
            {/* Menu Header */}
            <div className="flex flex-col items-center pt-12 pb-8">
              {/* Close Button */}
              <div className="absolute top-6 right-6">
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="w-10 h-10 flex items-center justify-center hover:bg-dark-hover transition-all duration-200 group"
                >
                  <svg className="w-6 h-6 text-text-primary group-hover:text-brand-blue transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Logo */}
              <div className="mb-4">
                <a href="/" className="block">
                  <img src="/mommy.png" alt="Mommy's Place Logo" className="w-16 h-16 object-contain cursor-pointer hover:opacity-80 transition-opacity" />
                </a>
              </div>

              {/* App Title */}
              <h1 className="text-2xl font-semibold text-text-primary">Mommy's Place</h1>
            </div>

            {/* Menu Items */}
            <nav className="flex-1 px-6">
              <div className="space-y-2">
                {/* Home - Selected */}
                <a href="#" className="flex items-center px-4 py-3 bg-dark-hover text-text-primary font-medium transition-all duration-200 hover:bg-dark-card">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Home
                </a>

                {/* Other sites */}
                <a href="#" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 01 9-9" />
                  </svg>
                  Other sites
                </a>

                {/* Install App */}
                <a href="#" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Install App
                </a>

                {/* F.A.Q. */}
                <a href="#" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  F.A.Q.
                </a>

                {/* Blog */}
                <a href="#" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                  Blog
                </a>

                {/* Legal */}
                <a href="#" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Legal
                </a>

                {/* Settings */}
                <a href="#" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Settings
                </a>

                {/* Premium */}
                <a href="#" className="flex items-center px-4 py-3 text-brand-blue hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4 text-brand-blue" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5 16L3 14l5.5-5.5L12 12l4.5-4.5L22 9l-6.99 7L12 19l-7-3z"/>
                  </svg>
                  Premium
                </a>
              </div>
            </nav>

            {/* Social Footer */}
            <div className="px-6 pb-8">
              <div className="flex justify-center space-x-12">
                <a href="#" className="flex flex-col items-center text-text-secondary hover:text-text-primary transition-all duration-200">
                  <svg className="w-8 h-8 mb-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                  <span className="text-sm">Twitter</span>
                </a>

                <a href="#" className="flex flex-col items-center text-text-secondary hover:text-text-primary transition-all duration-200">
                  <svg className="w-8 h-8 mb-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419-.0190 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9460 2.4189-2.1568 2.4189Z"/>
                  </svg>
                  <span className="text-sm">Discord</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Content with blur effect when menu is open */}
      <div className={`transition-all duration-500 ease-in-out ${
        isMenuOpen ? 'blur-sm ml-80 pointer-events-none select-none' : ''
      }`}>
        <div className="container mx-auto px-6 py-8">
          {/* Title Section */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-semibold mb-3 text-text-primary tracking-tight">
              MOMMY'S PLACE
            </h1>
            <p className="text-text-secondary text-lg font-light">
              Find the best hentai of your favorite characters, games, anime, and more!
            </p>
          </div>

          <SearchSection />

          {/* Featured Section */}
          <div className="mb-12 flex justify-center">
            <div className="w-[628px]">
              <h2 className="text-2xl font-medium mb-2 text-text-primary">Featured</h2>
              <p className="text-text-muted mb-8 font-light">Tags & filters</p>
            </div>
          </div>
          
          <div className="space-y-8">
              {domains.map((domain, index) => (
                <div 
                  key={index} 
                  className="animate-float"
                  style={{ animationDelay: `${index * 0.2}s` }}
                >
                  <DomainSection domain={domain} />
                </div>
              ))}
            </div>
        </div>
      </div>
      
      {/* Feedback Button */}
      {isMenuOpen && (
        <div className="fixed right-6 top-1/2 transform -translate-y-1/2 z-40">
          <button className="bg-dark-card border border-dark-hover px-3 py-6 text-text-secondary hover:text-text-primary transition-all duration-200">
            <span className="text-sm font-light" style={{ writingMode: 'vertical-rl' }}>Feedback</span>
          </button>
        </div>
      )}
    </main>
  )
}