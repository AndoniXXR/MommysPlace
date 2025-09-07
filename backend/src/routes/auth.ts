import { Router } from 'express'
import { AuthController } from '../controllers/AuthController'
import { authenticateToken } from '../middleware/auth'
import rateLimit from 'express-rate-limit'

const router = Router()
const authController = new AuthController()

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 5 : 50, // 5 in production, 50 in development
  message: {
    success: false,
    error: 'Too many authentication attempts. Please try again later.',
    retryAfter: Math.ceil(15 * 60) // 15 minutes in seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return `${req.ip}_auth`
  }
})

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour  
  max: process.env.NODE_ENV === 'production' ? 3 : 20, // 3 in production, 20 in development
  message: {
    success: false,
    error: 'Too many registration attempts. Please try again later.',
    retryAfter: Math.ceil(60 * 60) // 1 hour in seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return `${req.ip}_register`
  }
})

// Public routes (no authentication required)
router.post('/register', registerLimiter, authController.register.bind(authController))
router.post('/login', authLimiter, authController.login.bind(authController))
router.post('/refresh', authController.refreshTokens.bind(authController))

// Password reset routes (public)
router.post('/forgot-password', authLimiter, authController.forgotPassword.bind(authController))
router.get('/reset-token/:token', authController.verifyResetToken.bind(authController))
router.post('/reset-password', authLimiter, authController.resetPassword.bind(authController))

// Protected routes (authentication required)
router.post('/logout', authenticateToken, authController.logout.bind(authController))
router.get('/profile', authenticateToken, authController.getProfile.bind(authController))
router.put('/profile', authenticateToken, authController.updateProfile.bind(authController))
router.put('/change-password', authenticateToken, authLimiter, authController.changePassword.bind(authController))
router.delete('/account', authenticateToken, authLimiter, authController.deleteAccount.bind(authController))

// Health check for auth system
router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      service: 'Authentication',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      endpoints: {
        public: [
          'POST /api/auth/register - Register new user',
          'POST /api/auth/login - Login user',
          'POST /api/auth/refresh - Refresh tokens',
          'POST /api/auth/forgot-password - Request password reset',
          'GET /api/auth/reset-token/:token - Verify reset token',
          'POST /api/auth/reset-password - Reset password with token'
        ],
        protected: [
          'POST /api/auth/logout - Logout user',
          'GET /api/auth/profile - Get user profile',
          'PUT /api/auth/profile - Update user profile',
          'PUT /api/auth/change-password - Change password',
          'DELETE /api/auth/account - Delete account'
        ]
      }
    },
    message: 'Authentication service is running'
  })
})

export default router