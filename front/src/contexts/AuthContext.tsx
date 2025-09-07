'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

interface User {
  id: string
  username: string
  email: string
  avatarUrl?: string
}

interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

interface AuthContextType {
  user: User | null
  tokens: AuthTokens | null
  isLoading: boolean
  login: (usernameOrEmail: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateProfile: (userData: Partial<User>) => void
  isAuthenticated: boolean
  showWelcome: boolean
  setShowWelcome: (show: boolean) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [tokens, setTokens] = useState<AuthTokens | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showWelcome, setShowWelcome] = useState(false)

  useEffect(() => {
    // Check if user is logged in on app start
    const savedTokens = localStorage.getItem('auth_tokens')
    const savedUser = localStorage.getItem('auth_user')
    const rememberMe = localStorage.getItem('auth_remember') === 'true'
    
    if (savedTokens && savedUser) {
      try {
        let tokensData
        
        // Handle both old format (direct tokens) and new format (with metadata)
        try {
          const parsed = JSON.parse(savedTokens)
          if (parsed.tokens) {
            // New format with rememberMe metadata
            tokensData = parsed.tokens
            const sessionAge = Date.now() - (parsed.timestamp || 0)
            const maxAge = parsed.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000 // 30 days vs 1 day
            
            if (sessionAge > maxAge) {
              throw new Error('Session expired')
            }
          } else {
            // Old format - direct tokens
            tokensData = parsed
          }
        } catch {
          tokensData = JSON.parse(savedTokens)
        }
        
        setTokens(tokensData)
        setUser(JSON.parse(savedUser))
      } catch (error) {
        console.error('Error loading saved auth data:', error)
        localStorage.removeItem('auth_tokens')
        localStorage.removeItem('auth_user')
        localStorage.removeItem('auth_remember')
      }
    }
    
    setIsLoading(false)
  }, [])

  const login = async (usernameOrEmail: string, password: string, rememberMe: boolean = false): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true)
      
      const response = await fetch('http://localhost:8081/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ usernameOrEmail, password, rememberMe }),
      })

      if (!response.ok) {
        if (response.status === 429) {
          return { success: false, error: 'Too many login attempts. Please try again later.' }
        }
        
        // Try to get the error message from the response
        try {
          const errorData = await response.json()
          let errorMessage = errorData.message || errorData.error || 'Login failed'
          
          return { success: false, error: errorMessage }
        } catch {
          // If we can't parse the error response, use a generic message
          return { success: false, error: `Login failed (${response.status}). Please check your credentials.` }
        }
      }

      const data = await response.json()

      if (data.success) {
        setUser(data.data.user)
        setTokens(data.data.tokens)
        
        // Save to localStorage with rememberMe flag
        const authData = {
          tokens: data.data.tokens,
          rememberMe: rememberMe,
          timestamp: Date.now()
        }
        
        localStorage.setItem('auth_tokens', JSON.stringify(authData))
        localStorage.setItem('auth_user', JSON.stringify(data.data.user))
        localStorage.setItem('auth_remember', rememberMe.toString())
        
        // Show welcome notification for login
        console.log('AuthContext: Setting showWelcome to true for login')
        setShowWelcome(true)
        
        return { success: true }
      } else {
        return { 
          success: false, 
          error: data.error || 'Invalid username/email or password. Please try again.' 
        }
      }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: 'Unable to connect to server. Please try again later.' }
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (username: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true)
      
      const response = await fetch('http://localhost:8081/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      })

      if (!response.ok) {
        if (response.status === 429) {
          return { success: false, error: 'Too many registration attempts. Please try again later.' }
        }
        
        // Try to get the error message from the response
        try {
          const errorData = await response.json()
          let errorMessage = errorData.message || errorData.error || 'Registration failed'
          
          // Handle validation errors first (they take priority)
          if (errorData.meta?.validationErrors && Array.isArray(errorData.meta.validationErrors)) {
            errorMessage = errorData.meta.validationErrors[0] // Show first validation error
          }
          
          return { success: false, error: errorMessage }
        } catch {
          // If we can't parse the error response, use a generic message
          return { success: false, error: `Registration failed (${response.status}). Please check your information.` }
        }
      }

      const data = await response.json()

      if (data.success) {
        setUser(data.data.user)
        setTokens(data.data.tokens)
        
        // Save to localStorage
        localStorage.setItem('auth_tokens', JSON.stringify(data.data.tokens))
        localStorage.setItem('auth_user', JSON.stringify(data.data.user))
        
        // Show welcome notification for new registration
        console.log('AuthContext: Setting showWelcome to true for registration')
        setShowWelcome(true)
        
        return { success: true }
      } else {
        return { 
          success: false, 
          error: data.error || 'Registration failed. Username or email might already be in use.' 
        }
      }
    } catch (error) {
      console.error('Registration error:', error)
      return { success: false, error: 'Unable to connect to server. Please try again later.' }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    setTokens(null)
    localStorage.removeItem('auth_tokens')
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_remember')
    
    // Optional: Call logout endpoint
    if (tokens) {
      fetch('http://localhost:8081/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokens.accessToken}`,
        },
      }).catch(console.error)
    }
  }

  const updateProfile = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData }
      setUser(updatedUser)
      localStorage.setItem('auth_user', JSON.stringify(updatedUser))
    }
  }

  const isAuthenticated = !!user && !!tokens

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated,
        showWelcome,
        setShowWelcome,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}