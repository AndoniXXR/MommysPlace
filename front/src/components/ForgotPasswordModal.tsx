'use client'

import { useState } from 'react'

interface ForgotPasswordModalProps {
  isOpen: boolean
  onClose: () => void
  onBack: () => void
}

export default function ForgotPasswordModal({ isOpen, onClose, onBack }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    setIsLoading(true)

    if (!email) {
      setMessage('Please enter your email address')
      setIsLoading(false)
      return
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setMessage('Please enter a valid email address')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('http://localhost:8081/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (data.success) {
        setIsSuccess(true)
        setMessage(data.message || 'Password reset instructions have been sent to your email.')
      } else {
        setMessage(data.error || 'Failed to send password reset email. Please try again.')
      }
    } catch (error) {
      console.error('Forgot password error:', error)
      setMessage('Unable to connect to server. Please try again later.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setEmail('')
    setMessage('')
    setIsSuccess(false)
    onClose()
  }

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-dark-card border border-dark-hover rounded-lg w-full max-w-md p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-text-primary">
              {isSuccess ? 'Check Your Email' : 'Forgot Password'}
            </h2>
            <button
              onClick={handleClose}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {isSuccess ? (
            /* Success State */
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-text-primary mb-2">Email Sent!</p>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {message}
                </p>
              </div>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                <p className="text-blue-400 text-sm">
                  <strong>What's next?</strong>
                </p>
                <ul className="text-blue-300 text-xs mt-2 space-y-1">
                  <li>• Check your email inbox</li>
                  <li>• Look for an email from Mommy's Place</li>
                  <li>• Click the reset link (expires in 1 hour)</li>
                  <li>• Check spam folder if you don't see it</li>
                </ul>
              </div>
              <button
                onClick={handleClose}
                className="w-full bg-brand-blue hover:bg-blue-600 text-white font-medium py-3 rounded-lg transition-colors"
              >
                Got it
              </button>
            </div>
          ) : (
            /* Form State */
            <>
              <div className="mb-6">
                <p className="text-text-secondary text-sm leading-relaxed">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-hover border border-dark-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                    placeholder="Enter your email address"
                    disabled={isLoading}
                    autoFocus
                  />
                </div>

                {message && (
                  <div className={`${isSuccess ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'} border rounded-lg p-4`}>
                    <p className={`text-sm ${isSuccess ? 'text-green-400' : 'text-red-400'}`}>
                      {message}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-brand-blue hover:bg-blue-600 disabled:bg-gray-600 text-white font-medium py-3 rounded-lg transition-colors"
                >
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>

              {/* Back to Login */}
              <div className="mt-4 text-center">
                <button
                  onClick={onBack}
                  className="text-text-muted hover:text-text-secondary text-sm transition-colors"
                >
                  ← Back to Login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
