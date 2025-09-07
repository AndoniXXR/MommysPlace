'use client'

import { useState, useEffect } from 'react'

interface WelcomeNotificationProps {
  isVisible: boolean
  username: string
  onClose: () => void
}

export default function WelcomeNotification({ isVisible, username, onClose }: WelcomeNotificationProps) {
  const [isAnimatingOut, setIsAnimatingOut] = useState(false)

  useEffect(() => {
    if (isVisible) {
      // Auto close after 4 seconds
      const timer = setTimeout(() => {
        handleClose()
      }, 4000)

      return () => clearTimeout(timer)
    }
  }, [isVisible])

  const handleClose = () => {
    setIsAnimatingOut(true)
    setTimeout(() => {
      onClose()
      setIsAnimatingOut(false)
    }, 300)
  }

  if (!isVisible && !isAnimatingOut) return null

  return (
    <>
      {/* Backdrop blur */}
      <div 
        className={`fixed inset-0 z-40 transition-all duration-300 ${
          isVisible && !isAnimatingOut 
            ? 'backdrop-blur-sm bg-black/10' 
            : 'backdrop-blur-none bg-transparent'
        }`}
        onClick={handleClose}
      />

      {/* Welcome notification */}
      <div 
        className={`fixed top-8 right-8 z-50 transform transition-all duration-500 ease-out ${
          isVisible && !isAnimatingOut
            ? 'translate-y-0 opacity-100 scale-100'
            : '-translate-y-4 opacity-0 scale-95'
        }`}
      >
        <div className="bg-dark-card/95 backdrop-blur-lg border border-dark-hover rounded-lg shadow-2xl p-6 min-w-[280px] max-w-[320px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              {/* Welcome icon */}
              <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-sm font-medium text-green-400">Welcome!</span>
            </div>
            
            {/* Close button */}
            <button
              onClick={handleClose}
              className="text-text-muted hover:text-text-secondary transition-colors p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <p className="text-text-primary font-medium">
              Welcome back, <span className="text-brand-blue">{username}</span>!
            </p>
            <p className="text-text-secondary text-sm">
              You're now logged in and ready to save your bookmarks.
            </p>
          </div>

          {/* Progress bar */}
          <div className="mt-4 w-full bg-dark-hover rounded-full h-1">
            <div 
              className="bg-brand-blue h-1 rounded-full transition-all duration-[4000ms] ease-linear"
              style={{
                width: isVisible && !isAnimatingOut ? '0%' : '100%',
                animation: isVisible && !isAnimatingOut ? 'progress 4s linear forwards' : 'none'
              }}
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </>
  )
}