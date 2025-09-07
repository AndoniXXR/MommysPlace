'use client'

import { useEffect } from 'react'

interface WelcomeModalProps {
  isOpen: boolean
  onClose: () => void
  username: string
  isNewUser?: boolean
}

export default function WelcomeModal({ isOpen, onClose, username, isNewUser = false }: WelcomeModalProps) {
  console.log('WelcomeModal: Called with isOpen:', isOpen, 'username:', username)
  
  // Auto-close after 4 seconds
  useEffect(() => {
    if (isOpen) {
      console.log('WelcomeModal: Opening for user:', username)
      const timer = setTimeout(() => {
        console.log('WelcomeModal: Auto-closing')
        onClose()
      }, 4000)
      
      return () => clearTimeout(timer)
    }
  }, [isOpen, onClose, username])

  // Welcome messages as requested by user (translated to English)
  const getRandomWelcomeMessage = () => {
    const messages = [
      `Welcome ${username} to mommy's house`,
      `I hope you have good faps ${username} with mommy`,
      `${username} mommy will help you cum in her room`,
      `${username} will you help mommy get fucked?`,
      `Ready for some fun ${username}? Mommy's waiting`,
      `${username}, let mommy take care of you tonight`,
      `Welcome back ${username}, mommy missed you`,
      `Time to play ${username}, mommy's room is ready`
    ]
    
    return messages[Math.floor(Math.random() * messages.length)]
  }

  if (!isOpen) {
    return null
  }

  console.log('WelcomeModal: Rendering modal for:', username)

  return (
    <>
      {/* Modal positioned in top-right corner */}
      <div className="fixed top-4 right-4 z-[9999] max-w-sm w-full">
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 border-2 border-white/20 rounded-lg shadow-2xl overflow-hidden">
          <div className="p-4">
            {/* Header with close button */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-white">
                  {isNewUser ? 'Welcome!' : 'Welcome Back!'}
                </h3>
              </div>
              
              <button
                onClick={onClose}
                className="text-white/70 hover:text-white transition-colors p-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Welcome message */}
            <div className="mb-4">
              <p className="text-white/90 text-sm leading-relaxed">
                {getRandomWelcomeMessage()}
              </p>
            </div>
            
            {/* Decorative element */}
            <div className="flex items-center gap-2 text-xs text-white/70">
              <div className="flex-1 h-px bg-gradient-to-r from-white/30 to-transparent"></div>
              <span>💕</span>
              <div className="flex-1 h-px bg-gradient-to-l from-white/30 to-transparent"></div>
            </div>

            {/* Auto-close progress bar */}
            <div className="mt-3">
              <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white animate-progress-bar"
                  style={{
                    animation: 'progress 4s linear forwards'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes progress {
          from { width: 0% }
          to { width: 100% }
        }
        
        .animate-progress-bar {
          animation: progress 4s linear forwards;
        }
      `}</style>
    </>
  )
}
