import { v4 as uuidv4 } from 'uuid'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { getDatabase } from '../database/Database'
import { EmailService } from './EmailService'

export interface PasswordResetToken {
  id: string
  userId: string
  token: string
  expiresAt: string
  used: boolean
  createdAt: string
}

export class PasswordResetService {
  private db = getDatabase()
  private emailService = new EmailService()

  // Generate and send password reset token
  async initiatePasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    try {
      // Find user by email
      const userRow = await this.db.get(
        'SELECT id, username, email FROM users WHERE email = ?',
        [email]
      )

      if (!userRow) {
        // Don't reveal if email exists for security
        return {
          success: true,
          message: 'If an account with that email exists, we\'ve sent a password reset link.'
        }
      }

      const user = userRow as any

      // Generate secure reset token
      const resetToken = crypto.randomBytes(32).toString('hex')
      const tokenId = uuidv4()
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
      const expiresAtString = expiresAt.toISOString().slice(0, 19).replace('T', ' ') // MySQL format

      // Invalidate any existing tokens for this user
      await this.db.run(
        'UPDATE password_reset_tokens SET used = TRUE WHERE user_id = ? AND used = FALSE',
        [user.id]
      )

      // Store new reset token
      await this.db.run(
        'INSERT INTO password_reset_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
        [tokenId, user.id, resetToken, expiresAtString]
      )

      // Send reset email
      const emailSent = await this.emailService.sendPasswordResetEmail(
        user.email,
        user.username,
        resetToken
      )

      if (!emailSent) {
        console.error('Failed to send password reset email to:', email)
        // Still return success for security (don't reveal email sending issues)
      }

      console.log(`🔐 Password reset initiated for user: ${user.username} (${email})`)

      return {
        success: true,
        message: 'If an account with that email exists, we\'ve sent a password reset link.'
      }
    } catch (error) {
      console.error('Error initiating password reset:', error)
      return {
        success: false,
        message: 'Unable to process password reset request. Please try again later.'
      }
    }
  }

  // Verify reset token and return user info
  async verifyResetToken(token: string): Promise<{ valid: boolean; userId?: string; message: string }> {
    try {
      const tokenRow = await this.db.get(`
        SELECT prt.*, u.username, u.email 
        FROM password_reset_tokens prt
        JOIN users u ON prt.user_id = u.id
        WHERE prt.token = ? AND prt.used = FALSE
      `, [token])

      if (!tokenRow) {
        return {
          valid: false,
          message: 'Invalid or expired reset token.'
        }
      }

      const tokenData = tokenRow as any
      const now = new Date()
      const expiresAt = new Date(tokenData.expires_at)

      if (now > expiresAt) {
        // Mark as used to prevent reuse
        await this.db.run(
          'UPDATE password_reset_tokens SET used = TRUE WHERE token = ?',
          [token]
        )

        return {
          valid: false,
          message: 'Reset token has expired. Please request a new one.'
        }
      }

      return {
        valid: true,
        userId: tokenData.user_id,
        message: 'Token is valid.'
      }
    } catch (error) {
      console.error('Error verifying reset token:', error)
      return {
        valid: false,
        message: 'Unable to verify reset token.'
      }
    }
  }

  // Reset password using valid token
  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      // Verify token first
      const verification = await this.verifyResetToken(token)
      if (!verification.valid || !verification.userId) {
        return {
          success: false,
          message: verification.message
        }
      }

      // Get current user data including current password hash
      const userRow = await this.db.get(
        'SELECT password_hash FROM users WHERE id = ?',
        [verification.userId]
      )

      if (!userRow) {
        return {
          success: false,
          message: 'User not found.'
        }
      }

      const user = userRow as any

      // Check if new password is the same as current password
      const isSamePassword = await bcrypt.compare(newPassword, user.password_hash)
      if (isSamePassword) {
        return {
          success: false,
          message: 'New password cannot be the same as your current password. Please choose a different password.'
        }
      }

      // Hash new password
      const saltRounds = 12
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds)

      // Update user password
      await this.db.run(
        'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [hashedPassword, verification.userId]
      )

      // Mark token as used
      await this.db.run(
        'UPDATE password_reset_tokens SET used = TRUE WHERE token = ?',
        [token]
      )

      // Invalidate all user sessions for security
      await this.db.run(
        'DELETE FROM user_sessions WHERE user_id = ?',
        [verification.userId]
      )

      console.log(`🔐 Password reset completed for user ID: ${verification.userId}`)

      return {
        success: true,
        message: 'Password has been reset successfully. Please login with your new password.'
      }
    } catch (error) {
      console.error('Error resetting password:', error)
      return {
        success: false,
        message: 'Unable to reset password. Please try again later.'
      }
    }
  }

  // Clean up expired tokens (utility method)
  async cleanupExpiredTokens(): Promise<number> {
    try {
      const result = await this.db.run(
        'DELETE FROM password_reset_tokens WHERE expires_at < datetime("now") OR used = TRUE'
      )
      
      const deletedCount = (result as any).changes || 0
      if (deletedCount > 0) {
        console.log(`🧹 Cleaned up ${deletedCount} expired/used password reset tokens`)
      }
      
      return deletedCount
    } catch (error) {
      console.error('Error cleaning up expired tokens:', error)
      return 0
    }
  }

  // Get reset token info (for debugging/admin)
  async getTokenInfo(token: string): Promise<PasswordResetToken | null> {
    try {
      const tokenRow = await this.db.get(
        'SELECT * FROM password_reset_tokens WHERE token = ?',
        [token]
      )
      
      return tokenRow as PasswordResetToken || null
    } catch (error) {
      console.error('Error getting token info:', error)
      return null
    }
  }
}
