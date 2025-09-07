'use client'

import { useEffect } from 'react'

interface BookmarkSuccessModalProps {
  isOpen: boolean
  onClose: () => void
  postTitle?: string
}

export default function BookmarkSuccessModal({ isOpen, onClose, postTitle }: BookmarkSuccessModalProps) {
  // Auto-close after 3 seconds
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose()
      }, 3000)
      
      return () => clearTimeout(timer)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop blur overlay */}
      <div className="fixed inset-0 z-50 backdrop-blur-sm bg-black/20" />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-dark-card border border-dark-hover rounded-lg shadow-xl max-w-md w-full">
          <div className="p-6">
            {/* Success icon and message */}
            <div className="text-center">
              <div className="mb-4">
                <div className="w-16 h-16 mx-auto bg-green-500/20 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              
              <h2 className="text-xl font-semibold text-text-primary mb-2">
                Bookmark Saved!
              </h2>
              
              <p className="text-text-secondary text-sm mb-4">
                {postTitle ? `"${postTitle}" has been` : 'Post has been'} added to your bookmarks collection.
              </p>
              
              <div className="flex items-center justify-center gap-2 text-xs text-text-muted">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Visit your bookmarks page to view your collection
              </div>
            </div>

            {/* Close button */}
            <div className="mt-6">
              <button
                onClick={onClose}
                className="w-full bg-transparent border border-dark-hover hover:bg-dark-hover text-text-primary font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Continue Browsing
              </button>
            </div>

            {/* Auto-close progress bar */}
            <div className="mt-4">
              <div className="w-full bg-dark-hover h-1 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-blue animate-progress-bar"
                  style={{
                    animation: 'progress 3s linear forwards'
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
          animation: progress 3s linear forwards;
        }
      `}</style>
    </>
  )
}