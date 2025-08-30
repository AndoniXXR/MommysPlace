import { Request, Response, NextFunction } from 'express'
import { ApiResponse } from '../types/ApiResponse'

interface CustomError extends Error {
  statusCode?: number
  code?: string
  isOperational?: boolean
}

export const errorHandler = (
  error: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('🚨 Error occurred:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  })

  const statusCode = error.statusCode || 500
  const isDevelopment = process.env.NODE_ENV === 'development'

  let errorMessage = '🔧 Something went sideways in the gallery engine.'
  let suggestion = 'Please try again in a moment!'

  if (error.message.includes('ECONNREFUSED')) {
    errorMessage = '🌐 External gallery service is temporarily unavailable.'
    suggestion = 'Our art curators are working on reconnecting!'
  } else if (error.message.includes('timeout')) {
    errorMessage = '⏱️ Request took too long to process.'
    suggestion = 'Try reducing the number of results or simplify your search.'
  } else if (error.message.includes('ENOTFOUND')) {
    errorMessage = '🔍 Gallery source not found.'
    suggestion = 'Check if the gallery source is still available.'
  } else if (error.code === 'LIMIT_FILE_SIZE') {
    errorMessage = '📁 File size exceeds our gallery limits.'
    suggestion = 'Please use a smaller image or different format.'
  } else if (statusCode === 401) {
    errorMessage = '🔐 Authentication required for this gallery.'
    suggestion = 'Please check your API credentials.'
  } else if (statusCode === 403) {
    errorMessage = '🚫 Access denied to this gallery section.'
    suggestion = 'Verify you have the necessary permissions.'
  } else if (statusCode === 404) {
    errorMessage = '🎭 The requested masterpiece has vanished from our gallery.'
    suggestion = 'Double-check the ID or try browsing our collections.'
  } else if (statusCode === 429) {
    errorMessage = '🚀 Whoa there, speed racer! Too many requests.'
    suggestion = 'Take a coffee break and try again in a few minutes.'
  } else if (statusCode === 413) {
    errorMessage = '📦 Request payload is too large for our systems.'
    suggestion = 'Try breaking your request into smaller chunks.'
  }

  const errorResponse: ApiResponse<null> = {
    success: false,
    error: errorMessage,
    meta: {
      suggestion,
      statusCode,
      errorCode: error.code,
      timestamp: new Date().toISOString(),
      requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      supportTip: '💡 If this persists, our gallery support team is here to help!'
    },
    timestamp: new Date().toISOString()
  }

  if (isDevelopment) {
    errorResponse.meta!.debug = {
      originalMessage: error.message,
      stack: error.stack?.split('\n').slice(0, 5),
      url: req.url,
      method: req.method,
      headers: req.headers,
      body: req.body
    }
  }

  if (statusCode >= 500) {
    errorResponse.meta!.incident = `INC_${Date.now()}`
    console.error(`🆘 Server Error [${errorResponse.meta!.incident}]:`, error)
  }

  res.status(statusCode).json(errorResponse)
}

export const notFoundHandler = (req: Request, res: Response): void => {
  const response: ApiResponse<null> = {
    success: false,
    error: '🗺️ This path leads nowhere in our gallery.',
    meta: {
      suggestion: 'Check the URL or explore our available endpoints.',
      availableEndpoints: [
        '/api/gallery/:source/feed',
        '/api/discovery/tags/search', 
        '/api/media/:id/showcase',
        '/api/health'
      ],
      requestedPath: req.path,
      method: req.method,
      documentation: `${req.protocol}://${req.get('host')}/api`
    },
    timestamp: new Date().toISOString()
  }

  res.status(404).json(response)
}

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

export class AppError extends Error {
  public readonly statusCode: number
  public readonly isOperational: boolean
  public readonly code?: string

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
    this.code = code

    Error.captureStackTrace(this, this.constructor)
  }
}

export const createError = (
  message: string,
  statusCode: number = 500,
  code?: string
): AppError => {
  return new AppError(message, statusCode, code)
}