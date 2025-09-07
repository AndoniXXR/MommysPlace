export interface CircuitBreakerState {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN'
  failures: number
  lastFailureTime?: number
  successCount: number
  totalRequests: number
}

export interface CircuitBreakerOptions {
  failureThreshold: number      // Number of failures before opening
  timeout: number              // Time to wait before attempting reset (ms) 
  resetTimeout: number         // Time to wait in half-open state (ms)
  successThreshold: number     // Successful calls needed to close circuit in half-open
}

export class CircuitBreakerService {
  private circuits: Map<string, CircuitBreakerState> = new Map()
  private options: CircuitBreakerOptions

  constructor(options: Partial<CircuitBreakerOptions> = {}) {
    this.options = {
      failureThreshold: 5,      // 5 failures
      timeout: 60000,          // 1 minute
      resetTimeout: 30000,     // 30 seconds 
      successThreshold: 3,     // 3 successes
      ...options
    }
  }

  async execute<T>(
    circuitName: string, 
    operation: () => Promise<T>,
    fallback?: () => Promise<T>
  ): Promise<T> {
    const circuit = this.getOrCreateCircuit(circuitName)

    // Check circuit state
    if (this.shouldRejectRequest(circuit)) {
      console.log(`🔥 Circuit breaker OPEN for ${circuitName} - request rejected`)
      if (fallback) {
        return await fallback()
      }
      throw new Error(`Circuit breaker is OPEN for ${circuitName}`)
    }

    // Attempt to transition to half-open if timeout reached
    if (circuit.state === 'OPEN' && this.shouldAttemptReset(circuit)) {
      circuit.state = 'HALF_OPEN'
      circuit.successCount = 0
      console.log(`🔄 Circuit breaker transitioning to HALF_OPEN for ${circuitName}`)
    }

    try {
      const result = await operation()
      this.recordSuccess(circuit, circuitName)
      return result
    } catch (error) {
      this.recordFailure(circuit, circuitName)
      
      // Try fallback if available
      if (fallback && circuit.state === 'OPEN') {
        try {
          return await fallback()
        } catch (fallbackError) {
          console.error(`❌ Both primary and fallback failed for ${circuitName}`)
          throw error // Throw original error
        }
      }
      
      throw error
    }
  }

  private getOrCreateCircuit(name: string): CircuitBreakerState {
    if (!this.circuits.has(name)) {
      this.circuits.set(name, {
        state: 'CLOSED',
        failures: 0,
        successCount: 0,
        totalRequests: 0
      })
    }
    return this.circuits.get(name)!
  }

  private shouldRejectRequest(circuit: CircuitBreakerState): boolean {
    return circuit.state === 'OPEN' && !this.shouldAttemptReset(circuit)
  }

  private shouldAttemptReset(circuit: CircuitBreakerState): boolean {
    if (circuit.state !== 'OPEN' || !circuit.lastFailureTime) {
      return false
    }
    return Date.now() - circuit.lastFailureTime > this.options.timeout
  }

  private recordSuccess(circuit: CircuitBreakerState, circuitName: string) {
    circuit.totalRequests++
    
    if (circuit.state === 'HALF_OPEN') {
      circuit.successCount++
      console.log(`✅ Success in HALF_OPEN state for ${circuitName} (${circuit.successCount}/${this.options.successThreshold})`)
      
      if (circuit.successCount >= this.options.successThreshold) {
        circuit.state = 'CLOSED'
        circuit.failures = 0
        circuit.successCount = 0
        circuit.lastFailureTime = undefined
        console.log(`🟢 Circuit breaker CLOSED for ${circuitName} after ${this.options.successThreshold} successes`)
      }
    } else if (circuit.state === 'CLOSED') {
      // Reset failure count on success when closed
      if (circuit.failures > 0) {
        circuit.failures = Math.max(0, circuit.failures - 1)
      }
    }
  }

  private recordFailure(circuit: CircuitBreakerState, circuitName: string) {
    circuit.totalRequests++
    circuit.failures++
    circuit.lastFailureTime = Date.now()

    console.log(`❌ Failure recorded for ${circuitName} (${circuit.failures}/${this.options.failureThreshold})`)

    if (circuit.state === 'CLOSED' && circuit.failures >= this.options.failureThreshold) {
      circuit.state = 'OPEN'
      console.log(`🔴 Circuit breaker OPEN for ${circuitName} after ${circuit.failures} failures`)
    } else if (circuit.state === 'HALF_OPEN') {
      circuit.state = 'OPEN'
      console.log(`🔴 Circuit breaker back to OPEN for ${circuitName} - half-open attempt failed`)
    }
  }

  // Get current state of a circuit
  getCircuitState(circuitName: string): CircuitBreakerState | null {
    return this.circuits.get(circuitName) || null
  }

  // Get all circuit states for monitoring
  getAllCircuits(): Record<string, CircuitBreakerState> {
    const result: Record<string, CircuitBreakerState> = {}
    this.circuits.forEach((state, name) => {
      result[name] = { ...state } // Return copy to prevent modification
    })
    return result
  }

  // Manually reset a circuit (for admin operations)
  resetCircuit(circuitName: string): boolean {
    const circuit = this.circuits.get(circuitName)
    if (circuit) {
      circuit.state = 'CLOSED'
      circuit.failures = 0
      circuit.successCount = 0
      circuit.lastFailureTime = undefined
      console.log(`🔄 Circuit breaker manually reset for ${circuitName}`)
      return true
    }
    return false
  }

  // Get statistics for monitoring
  getStats(): {
    totalCircuits: number
    openCircuits: number
    halfOpenCircuits: number
    closedCircuits: number
  } {
    const states = Array.from(this.circuits.values())
    return {
      totalCircuits: states.length,
      openCircuits: states.filter(s => s.state === 'OPEN').length,
      halfOpenCircuits: states.filter(s => s.state === 'HALF_OPEN').length,
      closedCircuits: states.filter(s => s.state === 'CLOSED').length
    }
  }
}

// Global circuit breaker instance
export const circuitBreaker = new CircuitBreakerService({
  failureThreshold: 3,     // Open after 3 failures 
  timeout: 30000,          // Wait 30 seconds before retry
  resetTimeout: 10000,     // 10 seconds in half-open
  successThreshold: 2      // Need 2 successes to close
})