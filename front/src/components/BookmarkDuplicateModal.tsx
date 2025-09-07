'use client'

import { useEffect } from 'react'

interface BookmarkDuplicateModalProps {
  isOpen: boolean
  onClose: () => void
  postTitle?: string
}

export default function BookmarkDuplicateModal({ isOpen, onClose, postTitle }: BookmarkDuplicateModalProps) {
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
            {/* Warning icon and message */}
            <div className="text-center">
              <div className="mb-4">
                <div className="w-16 h-16 mx-auto bg-yellow-500/20 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
              </div>
              
              <h2 className="text-xl font-semibold text-text-primary mb-2">
                Ya tienes este post guardado
              </h2>
              
              <p className="text-text-secondary text-sm mb-4">
                {postTitle ? `"${postTitle}" ya está` : 'Este post ya está'} en tu colección de bookmarks.
              </p>
              
              <div className="flex items-center justify-center gap-2 text-xs text-text-muted">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
                Visita tu página de bookmarks para verlo
              </div>
            </div>

            {/* Close button */}
            <div className="mt-6">
              <button
                onClick={onClose}
                className="w-full bg-transparent border border-dark-hover hover:bg-dark-hover text-text-primary font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Continuar navegando
              </button>
            </div>

            {/* Auto-close progress bar */}
            <div className="mt-4">
              <div className="w-full bg-dark-hover h-1 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-400 animate-progress-bar"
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