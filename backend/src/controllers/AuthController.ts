import { Request, Response } from 'express'
import { UserService, User, AuthTokens } from '../services/UserService'
import { PasswordResetService } from '../services/PasswordResetService'
import { ApiResponse } from '../types/ApiResponse'
import { validateRegistrationData, validatePassword, sanitizeInput } from '../utils/validation'
import { logLoginAttempt, logRegistrationAttempt, logSuspiciousActivity } from '../utils/securityLogger'

export class AuthController {
  private userService = new UserService()
  private passwordResetService = new PasswordResetService()

  // Register new user
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password } = req.body

      // Basic input validation
      if (!username || !email || !password) {
        res.status(400).json({
          success: false,
          error: 'Username, email and password are required'
        } as ApiResponse<null>)
        return
      }

      // Comprehensive validation and sanitization
      const validation = validateRegistrationData(username, email, password)
      if (!validation.valid) {
        res.status(400).json({
          success: false,
          error: 'Validation failed',
          meta: {
            validationErrors: validation.errors
          }
        } as ApiResponse<null>)
        return
      }

      // Use sanitized data
      const { username: sanitizedUsername, email: sanitizedEmail, password: validatedPassword } = validation.sanitizedData

      // Create user
      const user = await this.userService.createUser(sanitizedUsername, sanitizedEmail, validatedPassword)
      
      // Generate tokens for immediate login (no remember for registration)
      const tokens = await this.userService.generateTokens(user.id, false)

      // Log successful registration
      logRegistrationAttempt(req.ip || 'unknown', req.get('User-Agent') || 'unknown', sanitizedUsername, true)

      res.status(201).json({
        success: true,
        data: {
          user: this.sanitizeUser(user),
          tokens
        },
        message: 'User registered successfully'
      } as ApiResponse<{user: Partial<User>, tokens: AuthTokens}>)

    } catch (error: any) {
      console.error('Registration error:', error)
      
      // Log failed registration
      logRegistrationAttempt(req.ip || 'unknown', req.get('User-Agent') || 'unknown', req.body.username || 'unknown', false)
      
      if (error.message.includes('Username or email already exists')) {
        res.status(409).json({
          success: false,
          error: 'Username or email already exists',
          message: 'This username or email is already registered. Please try a different one or login instead.'
        } as ApiResponse<null>)
      } else if (error.message.includes('UNIQUE constraint failed')) {
        // Handle SQLite unique constraint errors more specifically
        if (error.message.includes('username')) {
          res.status(409).json({
            success: false,
            error: 'Username already exists',
            message: 'This username is already taken. Please choose a different username.'
          } as ApiResponse<null>)
        } else if (error.message.includes('email')) {
          res.status(409).json({
            success: false,
            error: 'Email already exists', 
            message: 'This email address is already registered. Please use a different email or login instead.'
          } as ApiResponse<null>)
        } else {
          res.status(409).json({
            success: false,
            error: 'Username or email already exists',
            message: 'This username or email is already registered. Please try different credentials.'
          } as ApiResponse<null>)
        }
      } else {
        res.status(500).json({
          success: false,
          error: 'Registration failed',
          message: 'Unable to create account. Please try again later.'
        } as ApiResponse<null>)
      }
    }
  }

  // Login user
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { usernameOrEmail, password, rememberMe = false } = req.body

      if (!usernameOrEmail || !password) {
        res.status(400).json({
          success: false,
          error: 'Username/email and password are required'
        } as ApiResponse<null>)
        return
      }

      // Sanitize the username/email input
      const sanitizedUsernameOrEmail = sanitizeInput(usernameOrEmail)

      // Basic validation
      if (sanitizedUsernameOrEmail.length < 3) {
        res.status(400).json({
          success: false,
          error: 'Username or email is too short'
        } as ApiResponse<null>)
        return
      }

      if (password.length < 6) {
        res.status(400).json({
          success: false,
          error: 'Invalid credentials'
        } as ApiResponse<null>)
        return
      }

      const { user, tokens } = await this.userService.authenticateUser(sanitizedUsernameOrEmail, password, rememberMe)

      // Log successful login
      logLoginAttempt(req.ip || 'unknown', req.get('User-Agent') || 'unknown', user.id, true)

      res.status(200).json({
        success: true,
        data: {
          user: this.sanitizeUser(user),
          tokens
        },
        message: 'Login successful'
      } as ApiResponse<{user: Partial<User>, tokens: AuthTokens}>)

    } catch (error: any) {
      console.error('Login error:', error)
      
      // Log failed login attempt
      logLoginAttempt(req.ip || 'unknown', req.get('User-Agent') || 'unknown', undefined, false)
      
      if (error.message.includes('Invalid credentials')) {
        res.status(401).json({
          success: false,
          error: 'Invalid credentials',
          message: 'The username/email or password you entered is incorrect. Please check your credentials and try again.'
        } as ApiResponse<null>)
      } else if (error.message.includes('User not found')) {
        res.status(401).json({
          success: false,
          error: 'User not found',
          message: 'No account found with this username or email. Please check your credentials or register for a new account.'
        } as ApiResponse<null>)
      } else {
        res.status(500).json({
          success: false,
          error: 'Login failed',
          message: 'Unable to sign in. Please try again later.'
        } as ApiResponse<null>)
      }
    }
  }

  // Refresh tokens
  async refreshTokens(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          error: 'Refresh token is required'
        } as ApiResponse<null>)
        return
      }

      const tokens = await this.userService.refreshTokens(refreshToken)

      res.status(200).json({
        success: true,
        data: { tokens },
        message: 'Tokens refreshed successfully'
      } as ApiResponse<{tokens: AuthTokens}>)

    } catch (error: any) {
      console.error('Token refresh error:', error)
      res.status(401).json({
        success: false,
        error: 'Invalid refresh token'
      } as ApiResponse<null>)
    }
  }

  // Logout user (revoke tokens)
  async logout(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId // Set by auth middleware

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'Not authenticated'
        } as ApiResponse<null>)
        return
      }

      await this.userService.revokeTokens(userId)

      res.status(200).json({
        success: true,
        data: null,
        message: 'Logout successful'
      } as ApiResponse<null>)

    } catch (error: any) {
      console.error('Logout error:', error)
      res.status(500).json({
        success: false,
        error: 'Logout failed'
      } as ApiResponse<null>)
    }
  }

  // Get current user profile
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId // Set by auth middleware

      const user = await this.userService.getUserById(userId)
      const stats = await this.userService.getUserStats(userId)

      res.status(200).json({
        success: true,
        data: {
          user: this.sanitizeUser(user),
          stats
        },
        message: 'Profile retrieved successfully'
      } as ApiResponse<{user: Partial<User>, stats: any}>)

    } catch (error: any) {
      console.error('Get profile error:', error)
      res.status(500).json({
        success: false,
        error: 'Failed to get profile'
      } as ApiResponse<null>)
    }
  }

  // Update user profile
  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId // Set by auth middleware
      const updates = req.body

      // Remove sensitive fields
      delete updates.password
      delete updates.id
      delete updates.createdAt
      delete updates.updatedAt

      const user = await this.userService.updateUser(userId, updates)

      res.status(200).json({
        success: true,
        data: { user: this.sanitizeUser(user) },
        message: 'Profile updated successfully'
      } as ApiResponse<{user: Partial<User>}>)

    } catch (error: any) {
      console.error('Update profile error:', error)
      res.status(500).json({
        success: false,
        error: 'Failed to update profile'
      } as ApiResponse<null>)
    }
  }

  // Change password
  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId // Set by auth middleware
      const { currentPassword, newPassword } = req.body

      if (!currentPassword || !newPassword) {
        res.status(400).json({
          success: false,
          error: 'Current password and new password are required'
        } as ApiResponse<null>)
        return
      }

      if (newPassword.length < 6) {
        res.status(400).json({
          success: false,
          error: 'New password must be at least 6 characters long'
        } as ApiResponse<null>)
        return
      }

      await this.userService.changePassword(userId, currentPassword, newPassword)

      res.status(200).json({
        success: true,
        data: null,
        message: 'Password changed successfully'
      } as ApiResponse<null>)

    } catch (error: any) {
      console.error('Change password error:', error)
      
      if (error.message.includes('Invalid current password')) {
        res.status(400).json({
          success: false,
          error: 'Invalid current password'
        } as ApiResponse<null>)
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to change password'
        } as ApiResponse<null>)
      }
    }
  }

  // Delete account
  async deleteAccount(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId // Set by auth middleware
      const { password } = req.body

      if (!password) {
        res.status(400).json({
          success: false,
          error: 'Password is required to delete account'
        } as ApiResponse<null>)
        return
      }

      // Verify password before deletion
      const user = await this.userService.getUserById(userId)
      await this.userService.authenticateUser(user.username, password)

      // Delete user
      await this.userService.deleteUser(userId)

      res.status(200).json({
        success: true,
        data: null,
        message: 'Account deleted successfully'
      } as ApiResponse<null>)

    } catch (error: any) {
      console.error('Delete account error:', error)
      
      if (error.message.includes('Invalid credentials')) {
        res.status(400).json({
          success: false,
          error: 'Invalid password'
        } as ApiResponse<null>)
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to delete account'
        } as ApiResponse<null>)
      }
    }
  }

  // Initiate password reset
  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body

      if (!email) {
        res.status(400).json({
          success: false,
          error: 'Email is required'
        } as ApiResponse<null>)
        return
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        res.status(400).json({
          success: false,
          error: 'Invalid email format'
        } as ApiResponse<null>)
        return
      }

      const result = await this.passwordResetService.initiatePasswordReset(email)

      // Always return success for security (don't reveal if email exists)
      res.status(200).json({
        success: true,
        message: result.message,
        data: null
      } as ApiResponse<null>)

    } catch (error) {
      console.error('Forgot password error:', error)
      res.status(500).json({
        success: false,
        error: 'Unable to process password reset request'
      } as ApiResponse<null>)
    }
  }

  // Verify reset token
  async verifyResetToken(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.params

      if (!token) {
        res.status(400).json({
          success: false,
          error: 'Reset token is required'
        } as ApiResponse<null>)
        return
      }

      const verification = await this.passwordResetService.verifyResetToken(token)

      res.status(verification.valid ? 200 : 400).json({
        success: verification.valid,
        message: verification.message,
        data: verification.valid ? { tokenValid: true } : null
      } as ApiResponse<any>)

    } catch (error) {
      console.error('Verify reset token error:', error)
      res.status(500).json({
        success: false,
        error: 'Unable to verify reset token'
      } as ApiResponse<null>)
    }
  }

  // Reset password with token
  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, newPassword } = req.body

      if (!token || !newPassword) {
        res.status(400).json({
          success: false,
          error: 'Reset token and new password are required'
        } as ApiResponse<null>)
        return
      }

      // Validate new password
      const passwordValidation = validatePassword(newPassword)
      if (!passwordValidation.valid) {
        res.status(400).json({
          success: false,
          error: 'Invalid password',
          meta: {
            validationErrors: passwordValidation.errors
          }
        } as ApiResponse<null>)
        return
      }

      const result = await this.passwordResetService.resetPassword(token, newPassword)

      res.status(result.success ? 200 : 400).json({
        success: result.success,
        message: result.message,
        data: null
      } as ApiResponse<null>)

    } catch (error) {
      console.error('Reset password error:', error)
      res.status(500).json({
        success: false,
        error: 'Unable to reset password'
      } as ApiResponse<null>)
    }
  }

  // Remove password from user object for responses
  private sanitizeUser(user: User): Partial<User> {
    const { ...sanitized } = user
    return sanitized
  }
}