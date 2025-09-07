'use client'

interface UnauthenticatedModalProps {
  isOpen: boolean
  onClose: () => void
  onLogin: () => void
  onRegister: () => void
}

export default function UnauthenticatedModal({ isOpen, onClose, onLogin, onRegister }: UnauthenticatedModalProps) {
  if (!isOpen) return null

  return (
    <>
      {/* Backdrop blur overlay */}
      <div className="fixed inset-0 z-50 backdrop-blur-sm bg-black/30" />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-dark-card border border-dark-hover rounded-lg shadow-xl max-w-md w-full">
          <div className="p-6">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="mb-4">
                <svg className="w-16 h-16 mx-auto text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </div>
              
              <h2 className="text-xl font-semibold text-text-primary mb-2">
                Sign in to Save Bookmarks
              </h2>
              
              <p className="text-text-secondary text-sm">
                You need to be signed in to save posts to your personal collection. Create an account or sign in to continue.
              </p>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <button
                onClick={onLogin}
                className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
              >
                Sign In
              </button>
              
              <button
                onClick={onRegister}
                className="w-full bg-transparent border border-dark-hover hover:bg-dark-hover text-text-primary font-medium py-3 px-4 rounded-lg transition-colors duration-200"
              >
                Create Account
              </button>
              
              <button
                onClick={onClose}
                className="w-full bg-transparent text-text-secondary hover:text-text-primary font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}