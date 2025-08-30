import { Request, Response, NextFunction } from 'express'
import { validationResult } from 'express-validator'
import { ApiResponse } from '../types/ApiResponse'

export const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req)
  
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map(error => ({
      field: error.type === 'field' ? (error as any).path : 'unknown',
      message: error.msg,
      value: error.type === 'field' ? (error as any).value : undefined
    }))

    const response: ApiResponse<null> = {
      success: false,
      error: '🚨 Validation failed! Please check your request parameters.',
      meta: {
        validationErrors: errorDetails,
        totalErrors: errorDetails.length,
        suggestion: 'Double-check the API documentation for correct parameter formats.'
      },
      timestamp: new Date().toISOString()
    }

    res.status(400).json(response)
    return
  }

  next()
}