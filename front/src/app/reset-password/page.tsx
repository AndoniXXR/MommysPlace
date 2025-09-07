'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function ResetPasswordPage() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(true)
  const [tokenValid, setTokenValid] = useState(false)
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  // Password validation functions (same as RegisterModal)
  const validatePassword = (password: string) => {
    const errors = []
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long')
    }
    
    if (password.length > 128) {
      errors.push('Password must be less than 128 characters')
    }
    
    if (!/(?=.*[a-z])/.test(password)) {
      errors.push('Password must contain at least one lowercase letter')
    }
    
    if (!/(?=.*[A-Z])/.test(password)) {
      errors.push('Password must contain at least one uppercase letter')
    }
    
    if (!/(?=.*\d)/.test(password)) {
      errors.push('Password must contain at least one number')
    }
    
    if (!/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\?])/.test(password)) {
      errors.push('Password must contain at least one special character')
    }
    
    // Check for common weak passwords
    const commonPasswords = ['password', '123456', 'qwerty', 'abc123', 'password123', '12345678']
    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common. Please choose a more secure password')
    }
    
    return {
      isValid: errors.length === 0,
      errors
    }
  }

  const getPasswordStrength = (password: string) => {
    const validation = validatePassword(password)
    let score = 0
    const requirements = []

    if (password.length >= 8) {
      score += 1
      requirements.push({ text: 'At least 8 characters', met: true })
    } else {
      requirements.push({ text: 'At least 8 characters', met: false })
    }

    if (/[A-Z]/.test(password)) {
      score += 1
      requirements.push({ text: 'Uppercase letter', met: true })
    } else {
      requirements.push({ text: 'Uppercase letter', met: false })
    }

    if (/[a-z]/.test(password)) {
      score += 1
      requirements.push({ text: 'Lowercase letter', met: true })
    } else {
      requirements.push({ text: 'Lowercase letter', met: false })
    }

    if (/[0-9]/.test(password)) {
      score += 1
      requirements.push({ text: 'Number', met: true })
    } else {
      requirements.push({ text: 'Number', met: false })
    }

    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\?]/.test(password)) {
      score += 1
      requirements.push({ text: 'Special character', met: true })
    } else {
      requirements.push({ text: 'Special character', met: false })
    }

    // Check for common passwords
    const commonPasswords = ['password', '123456', 'qwerty', 'abc123', 'password123', '12345678']
    const isNotCommon = !commonPasswords.includes(password.toLowerCase())
    if (isNotCommon && password.length > 0) {
      score += 1
      requirements.push({ text: 'Not a common password', met: true })
    } else if (password.length > 0) {
      requirements.push({ text: 'Not a common password', met: false })
    }

    let strength = 'Very Weak'
    let color = 'text-red-400'
    
    if (score >= 6) {
      strength = 'Very Strong'
      color = 'text-green-500'
    } else if (score >= 5) {
      strength = 'Strong'
      color = 'text-green-400'
    } else if (score >= 4) {
      strength = 'Good'
      color = 'text-yellow-400'
    } else if (score >= 3) {
      strength = 'Fair'
      color = 'text-orange-400'
    } else if (score >= 1) {
      strength = 'Weak'
      color = 'text-red-300'
    }

    return {
      strength,
      color,
      score,
      requirements,
      isValid: validation.isValid,
      validationErrors: validation.errors
    }
  }

  // Verify token on component mount
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setMessage('Invalid reset link. Please request a new password reset.')
        setIsVerifying(false)
        return
      }

      try {
        const response = await fetch(`http://localhost:8081/api/auth/reset-token/${token}`)
        const data = await response.json()

        if (data.success) {
          setTokenValid(true)
        } else {
          setMessage(data.message || 'Invalid or expired reset token.')
        }
      } catch (error) {
        console.error('Token verification error:', error)
        setMessage('Unable to verify reset token. Please try again later.')
      } finally {
        setIsVerifying(false)
      }
    }

    verifyToken()
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')

    // Basic validation
    if (!password || !confirmPassword) {
      setMessage('Please fill in all fields')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match')
      return
    }

    // Password strength validation
    const passwordValidation = validatePassword(password)
    if (!passwordValidation.isValid) {
      setMessage(passwordValidation.errors[0]) // Show first error
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:8081/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword: password }),
      })

      const data = await response.json()

      if (data.success) {
        setIsSuccess(true)
        setMessage(data.message || 'Password has been reset successfully!')
      } else {
        // Check if it's the same password error
        if (data.error && data.error.includes('same')) {
          setMessage('⚠️ This is your current password. Please choose a different password.')
        } else {
          setMessage(data.error || data.message || 'Failed to reset password. Please try again.')
        }
      }
    } catch (error) {
      console.error('Reset password error:', error)
      setMessage('Unable to connect to server. Please try again later.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="bg-dark-card border border-dark-hover rounded-lg p-8 w-full max-w-md text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue mx-auto mb-4"></div>
          <p className="text-text-secondary">Verifying reset token...</p>
        </div>
      </div>
    )
  }

  if (!tokenValid) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="bg-dark-card border border-dark-hover rounded-lg p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-text-primary mb-2">Invalid Reset Link</h1>
            <p className="text-text-secondary mb-6">{message}</p>
            <Link 
              href="/"
              className="inline-block bg-brand-blue hover:bg-blue-600 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Go to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="bg-dark-card border border-dark-hover rounded-lg p-8 w-full max-w-md">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-text-primary mb-2">Password Reset Complete</h1>
            <p className="text-text-secondary mb-6">{message}</p>
            <p className="text-text-secondary text-sm mb-6">You can now login with your new password.</p>
            <Link 
              href="/"
              className="inline-block bg-brand-blue hover:bg-blue-600 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center">
      <div className="bg-dark-card border border-dark-hover rounded-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-text-primary mb-2">Reset Your Password</h1>
          <p className="text-text-secondary">Enter your new password below.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-12 bg-dark-hover border border-dark-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                placeholder="Enter your new password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            
            {/* Password Strength Indicator */}
            {password && (
              <div className="mt-3 p-3 bg-dark-hover/50 rounded-lg border border-dark-border/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-text-muted">Password Strength:</span>
                  <span className={`text-sm font-medium ${getPasswordStrength(password).color}`}>
                    {getPasswordStrength(password).strength}
                  </span>
                </div>
                
                {/* Validation Errors */}
                {!getPasswordStrength(password).isValid && getPasswordStrength(password).validationErrors.length > 0 && (
                  <div className="mb-3 p-2 bg-red-500/10 border border-red-500/20 rounded">
                    <div className="text-xs text-red-400 space-y-1">
                      {getPasswordStrength(password).validationErrors.map((error, index) => (
                        <div key={index}>• {error}</div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="space-y-1">
                  {getPasswordStrength(password).requirements.map((req, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${req.met ? 'bg-green-400' : 'bg-gray-400'}`} />
                      <span className={`text-xs ${req.met ? 'text-green-400' : 'text-text-muted'}`}>
                        {req.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Confirm New Password
            </label>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 bg-dark-hover border border-dark-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent"
              placeholder="Confirm your new password"
              disabled={isLoading}
            />
          </div>

          {message && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
              <p className="text-red-400 text-sm">{message}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-blue hover:bg-blue-600 disabled:bg-gray-600 text-white font-medium py-3 rounded-lg transition-colors"
          >
            {isLoading ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link 
            href="/"
            className="text-text-muted hover:text-text-secondary text-sm transition-colors"
          >
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}
