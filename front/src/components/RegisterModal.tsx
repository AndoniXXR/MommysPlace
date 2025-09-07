'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'

interface RegisterModalProps {
  isOpen: boolean
  onClose: () => void
  onSwitchToLogin: () => void
}

export default function RegisterModal({ isOpen, onClose, onSwitchToLogin }: RegisterModalProps) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const { register, isLoading } = useAuth()

  if (!isOpen) return null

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

  const sanitizeInput = (input: string) => {
    return input
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/['"]/g, '') // Remove quotes that could break SQL
      .trim() // Remove whitespace
  }

  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
    return emailRegex.test(email) && email.length <= 254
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
    } else if (score >= 2) {
      strength = 'Weak'
      color = 'text-red-300'
    }

    return { strength, color, requirements, score, isValid: validation.isValid, validationErrors: validation.errors }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    // Sanitize inputs
    const sanitizedUsername = sanitizeInput(username)
    const sanitizedEmail = sanitizeInput(email)

    if (!validateEmail(sanitizedEmail)) {
      setError('Please enter a valid email address')
      return
    }

    if (sanitizedUsername.length < 3 || sanitizedUsername.length > 30) {
      setError('Username must be between 3 and 30 characters long')
      return
    }

    // Validate username format (alphanumeric, underscore, hyphen only)
    if (!/^[a-zA-Z0-9_-]+$/.test(sanitizedUsername)) {
      setError('Username can only contain letters, numbers, underscores, and hyphens')
      return
    }

    const passwordValidation = validatePassword(password)
    if (!passwordValidation.isValid) {
      setError(passwordValidation.errors[0]) // Show first error
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    const result = await register(sanitizedUsername, sanitizedEmail, password)
    if (result.success) {
      onClose()
      // Stay on current page, let AuthContext handle the welcome notification
    } else {
      setError(result.error || 'Registration failed. Please try again.')
    }
  }

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-dark-card border border-dark-hover rounded-lg w-full max-w-md p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-text-primary">Register</h2>
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(sanitizeInput(e.target.value))}
                className="w-full px-4 py-3 bg-dark-hover border border-dark-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                placeholder="Choose a username (3-30 characters)"
                disabled={isLoading}
                maxLength={30}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(sanitizeInput(e.target.value))}
                className="w-full px-4 py-3 bg-dark-hover border border-dark-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                placeholder="Enter your email"
                disabled={isLoading}
                maxLength={254}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 bg-dark-hover border border-dark-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                  placeholder="Create a password (min 8 characters)"
                  disabled={isLoading}
                  maxLength={128}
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
                <div className="mt-2 p-3 bg-dark-bg/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-secondary">Password Strength:</span>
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
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 bg-dark-hover border border-dark-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-transparent"
                  placeholder="Confirm your password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                >
                  {showConfirmPassword ? (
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

              {/* Password Match Indicator */}
              {confirmPassword && (
                <div className="mt-2 flex items-center space-x-2">
                  {password === confirmPassword ? (
                    <>
                      <div className="w-2 h-2 bg-green-400 rounded-full" />
                      <span className="text-xs text-green-400">Passwords match</span>
                    </>
                  ) : (
                    <>
                      <div className="w-2 h-2 bg-red-400 rounded-full" />
                      <span className="text-xs text-red-400">Passwords don't match</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <svg className="w-5 h-5 text-red-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-red-400 text-sm font-medium">Registration Failed</p>
                    <p className="text-red-300 text-sm mt-1">{error}</p>
                    {error.includes('already exists') && (
                      <p className="text-red-200 text-xs mt-2">
                        💡 Tip: Try a different username/email or <button onClick={() => window.location.href = '/login'} className="underline hover:text-red-100">login instead</button>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-blue hover:bg-blue-600 disabled:bg-gray-600 text-white font-medium py-3 rounded-lg transition-colors"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          {/* Forgot Password */}
          <div className="mt-4 text-center">
            <button
              type="button"
              className="text-text-muted hover:text-text-secondary text-sm transition-colors"
              onClick={() => alert('Forgot password feature coming soon!')}
            >
              Forgot your password?
            </button>
          </div>

          {/* Switch to Login */}
          <div className="mt-4 text-center">
            <p className="text-text-secondary text-sm">
              Already have an account?{' '}
              <button
                onClick={onSwitchToLogin}
                className="text-brand-blue hover:text-blue-400 font-medium"
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}