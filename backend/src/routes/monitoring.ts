import { Router } from 'express'
import { circuitBreaker } from '../services/CircuitBreakerService'
import { getCacheService } from '../services/CacheService'

const router = Router()

// Circuit breaker status endpoint
router.get('/circuit-breakers', (req, res) => {
  try {
    const circuits = circuitBreaker.getAllCircuits()
    const stats = circuitBreaker.getStats()
    
    res.json({
      success: true,
      data: {
        summary: stats,
        circuits: circuits,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    console.error('Error getting circuit breaker status:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to get circuit breaker status'
    })
  }
})

// Reset specific circuit breaker (admin endpoint)
router.post('/circuit-breakers/:name/reset', (req, res) => {
  try {
    const { name } = req.params
    const success = circuitBreaker.resetCircuit(name)
    
    if (success) {
      res.json({
        success: true,
        message: `Circuit breaker '${name}' has been reset`
      })
    } else {
      res.status(404).json({
        success: false,
        error: `Circuit breaker '${name}' not found`
      })
    }
  } catch (error) {
    console.error('Error resetting circuit breaker:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to reset circuit breaker'
    })
  }
})

// Cache statistics endpoint
router.get('/cache', async (req, res) => {
  try {
    const cache = getCacheService()
    const stats = await cache.getStats()
    
    res.json({
      success: true,
      data: {
        ...stats,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    console.error('Error getting cache statistics:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to get cache statistics'
    })
  }
})

// Overall health check with detailed status
router.get('/health-detailed', async (req, res) => {
  try {
    const cache = getCacheService()
    const cacheStats = await cache.getStats()
    const circuitStats = circuitBreaker.getStats()
    const circuits = circuitBreaker.getAllCircuits()
    
    // Determine overall health
    const hasOpenCircuits = circuitStats.openCircuits > 0
    const cacheHealthy = cacheStats.hitRate > 0.1 // At least 10% hit rate
    
    const status = hasOpenCircuits ? 'degraded' : 'healthy'
    const httpStatus = status === 'healthy' ? 200 : 503
    
    res.status(httpStatus).json({
      success: true,
      status,
      timestamp: new Date().toISOString(),
      components: {
        cache: {
          status: cacheHealthy ? 'healthy' : 'degraded',
          stats: cacheStats
        },
        circuitBreakers: {
          status: hasOpenCircuits ? 'degraded' : 'healthy',
          summary: circuitStats,
          openCircuits: Object.entries(circuits)
            .filter(([_, state]) => state.state === 'OPEN')
            .map(([name, state]) => ({ name, state }))
        },
        apis: {
          status: hasOpenCircuits ? 'degraded' : 'healthy',
          details: circuits
        }
      }
    })
  } catch (error) {
    console.error('Error getting detailed health status:', error)
    res.status(500).json({
      success: false,
      status: 'error',
      error: 'Failed to get health status',
      timestamp: new Date().toISOString()
    })
  }
})

export default router