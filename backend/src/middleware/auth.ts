import { Request, Response, NextFunction } from 'express'
import { UserService } from '../services/UserService'
import { ApiResponse } from '../types/ApiResponse'

interface AuthRequest extends Request {
  userId?: string
  user?: any
}

const userService = new UserService()

// Middleware to authenticate required requests
export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null

    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Access token required'
      } as ApiResponse<null>)
      return
    }

    const user = await userService.validateToken(token)
    
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      } as ApiResponse<null>)
      return
    }

    // Add user info to request
    req.userId = user.id
    req.user = user
    
    next()
  } catch (error) {
    console.error('Authentication error:', error)
    res.status(401).json({
      success: false,
      error: 'Authentication failed'
    } as ApiResponse<null>)
  }
}

// Optional authentication - doesn't fail if no token, but adds user if valid token exists
export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null

    if (token) {
      const user = await userService.validateToken(token)
      if (user) {
        req.userId = user.id
        req.user = user
      }
    }

    next()
  } catch (error) {
    // Don't fail on optional auth, just continue without user
    console.log('Optional auth failed, continuing without user:', error.message)
    next()
  }
}

// Middleware to check if user owns resource
export const requireOwnership = (resourceUserIdField: string = 'userId') => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.userId
      const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField]

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'Authentication required'
        } as ApiResponse<null>)
        return
      }

      if (userId !== resourceUserId) {
        res.status(403).json({
          success: false,
          error: 'Access denied: You can only access your own resources'
        } as ApiResponse<null>)
        return
      }

      next()
    } catch (error) {
      console.error('Ownership check error:', error)
      res.status(500).json({
        success: false,
        error: 'Authorization failed'
      } as ApiResponse<null>)
    }
  }
}