'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Header from '@/components/Header'
import SearchSection from '@/components/SearchSection'
import DomainSection from '@/components/DomainSection'
import InstallPWA from '@/components/InstallPWA'
import SearchHistory from '@/components/SearchHistory'
import LoginModal from '@/components/LoginModal'
import RegisterModal from '@/components/RegisterModal'
import WelcomeModal from '@/components/WelcomeModal'
import { useAuth } from '@/contexts/AuthContext'

const domains = [
  {
    name: 'e621',
    displayName: 'e621.net',
    icon: 'https://e621.net/favicon.ico',
    isIcon: true,
    categories: [
      { name: 'Top posts', tag: 'score:>50', image: null },
      { name: 'Trending posts', tag: 'order:rank', image: null },
      { name: 'Popular by page', tag: 'order:favcount', image: null },
      { name: 'Best score', tag: 'order:score', image: null },
      { name: 'Dragons', tag: 'dragon', image: null }
    ]
  },
  {
    name: 'e926',
    displayName: 'e926.net (SFW)',
    icon: 'https://e926.net/favicon.ico',
    isIcon: true,
    categories: [
      { name: 'Safe posts', tag: 'rating:s', image: null },
      { name: 'Popular', tag: 'order:rank', image: null },
      { name: 'Trending', tag: 'order:favcount', image: null },
      { name: 'Best score', tag: 'order:score', image: null },
      { name: 'Recent', tag: 'order:id_desc', image: null }
    ]
  },
  {
    name: 'e6ai',
    displayName: 'e6ai.net',
    icon: 'https://e6ai.net/favicon.ico',
    isIcon: true,
    categories: [
      { name: 'Top posts', tag: 'score:>100', image: null },
      { name: 'Anthro', tag: 'anthro', image: null },
      { name: 'Female', tag: 'female', image: null },
      { name: 'Male', tag: 'male', image: null },
      { name: 'Best score', tag: 'order:score', image: null }
    ]
  },
  {
    name: 'yandere',
    displayName: 'yande.re',
    icon: 'https://yande.re/favicon.ico',
    isIcon: true,
    categories: [
      { name: 'Popular', tag: 'order:popular_1d', image: null },
      { name: 'Recent', tag: 'order:date', image: null },
      { name: 'Score', tag: 'order:score', image: null },
      { name: 'Rating Safe', tag: 'rating:s', image: null },
      { name: 'Rating Explicit', tag: 'rating:e', image: null }
    ]
  },
]

export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showRegisterModal, setShowRegisterModal] = useState(false)
  const { isAuthenticated, logout, user, showWelcome, setShowWelcome } = useAuth()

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


                {/* Install App */}
                <InstallPWA />

                {/* Authentication Buttons - Show based on login status */}
                {!isAuthenticated ? (
                  <>
                    {/* Login */}
                    <button 
                      onClick={() => setShowLoginModal(true)}
                      className="w-full flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200"
                    >
                      <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      Login
                    </button>

                    {/* Register */}
                    <button 
                      onClick={() => setShowRegisterModal(true)}
                      className="w-full flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200"
                    >
                      <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                      </svg>
                      Register
                    </button>
                  </>
                ) : (
                  <>
                    {/* User Info */}
                    <div className="flex items-center px-4 py-3 text-text-primary bg-dark-hover/50">
                      <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="font-medium">{user?.username}</span>
                    </div>

                    {/* Bookmarks */}
                    <Link 
                      href="/bookmarks"
                      className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200"
                    >
                      <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                      Bookmarks
                    </Link>

                    {/* Settings */}
                    <Link 
                      href="/settings"
                      className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200"
                    >
                      <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Settings
                    </Link>

                    {/* Logout */}
                    <button 
                      onClick={logout}
                      className="w-full flex items-center px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200"
                    >
                      <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </>
                )}

                {/* F.A.Q. */}
                <Link href="/faq" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  F.A.Q.
                </Link>


                {/* Legal */}
                <Link href="/legal" className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200">
                  <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Legal
                </Link>

              </div>
            </nav>

            {/* Social Footer */}
            <div className="px-6 pb-8">
              <div className="flex justify-center space-x-12">
                <a href="https://x.com/madam_snu" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center text-text-secondary hover:text-text-primary transition-all duration-200">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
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

          <SearchHistory />

          {/* Featured Section */}
          <div className="mb-12 flex justify-center">
            <div className="w-[870px]">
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

      {/* Auth Modals */}
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSwitchToRegister={() => {
          setShowLoginModal(false)
          setShowRegisterModal(true)
        }}
      />
      
      <RegisterModal 
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onSwitchToLogin={() => {
          setShowRegisterModal(false)
          setShowLoginModal(true)
        }}
      />

      {/* Welcome Modal */}
      <WelcomeModal 
        isOpen={!!showWelcome && !!user}
        username={user?.username || 'Unknown'}
        onClose={() => setShowWelcome(false)}
      />
    </main>
  )
}