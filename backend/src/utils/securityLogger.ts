export interface SecurityEvent {
  type: 'login_attempt' | 'registration_attempt' | 'failed_auth' | 'suspicious_activity' | 'rate_limit_exceeded'
  userId?: string
  ip: string
  userAgent?: string
  details: any
  timestamp: Date
  severity: 'low' | 'medium' | 'high' | 'critical'
}

class SecurityLogger {
  private events: SecurityEvent[] = []
  private maxEvents = 1000 // Keep last 1000 events in memory

  log(event: Omit<SecurityEvent, 'timestamp'>): void {
    const securityEvent: SecurityEvent = {
      ...event,
      timestamp: new Date()
    }

    // Add to memory store
    this.events.push(securityEvent)
    
    // Keep only last maxEvents
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents)
    }

    // Log to console with appropriate level
    const logMessage = this.formatLogMessage(securityEvent)
    
    switch (event.severity) {
      case 'critical':
        console.error('🚨 SECURITY CRITICAL:', logMessage)
        break
      case 'high':
        console.error('🔴 SECURITY HIGH:', logMessage)
        break
      case 'medium':
        console.warn('🟡 SECURITY MEDIUM:', logMessage)
        break
      case 'low':
        console.log('🔵 SECURITY LOW:', logMessage)
        break
    }

    // In production, you would send this to a proper logging service
    // like ELK stack, Splunk, or cloud logging services
  }

  private formatLogMessage(event: SecurityEvent): string {
    return `[${event.type}] IP: ${event.ip} | User: ${event.userId || 'anonymous'} | Details: ${JSON.stringify(event.details)}`
  }

  getRecentEvents(count: number = 10): SecurityEvent[] {
    return this.events.slice(-count)
  }

  getEventsByType(type: SecurityEvent['type'], limit: number = 50): SecurityEvent[] {
    return this.events
      .filter(event => event.type === type)
      .slice(-limit)
  }

  getEventsByIp(ip: string, limit: number = 50): SecurityEvent[] {
    return this.events
      .filter(event => event.ip === ip)
      .slice(-limit)
  }

  // Check for suspicious activity patterns
  detectSuspiciousActivity(ip: string, timeWindow: number = 300000): boolean { // 5 minutes
    const recentTime = Date.now() - timeWindow
    const recentFailures = this.events.filter(event => 
      event.ip === ip && 
      event.type === 'failed_auth' && 
      event.timestamp.getTime() > recentTime
    )

    // More than 5 failed attempts in 5 minutes is suspicious
    return recentFailures.length > 5
  }
}

// Singleton instance
const securityLogger = new SecurityLogger()

export default securityLogger

// Helper functions for common security events
export const logLoginAttempt = (ip: string, userAgent: string, userId?: string, success: boolean = true) => {
  securityLogger.log({
    type: success ? 'login_attempt' : 'failed_auth',
    userId,
    ip,
    userAgent,
    details: { success },
    severity: success ? 'low' : 'medium'
  })
}

export const logRegistrationAttempt = (ip: string, userAgent: string, username: string, success: boolean = true) => {
  securityLogger.log({
    type: 'registration_attempt',
    ip,
    userAgent,
    details: { username, success },
    severity: success ? 'low' : 'medium'
  })
}

export const logRateLimitExceeded = (ip: string, userAgent: string, endpoint: string) => {
  securityLogger.log({
    type: 'rate_limit_exceeded',
    ip,
    userAgent,
    details: { endpoint },
    severity: 'high'
  })
}

export const logSuspiciousActivity = (ip: string, userAgent: string, details: any) => {
  securityLogger.log({
    type: 'suspicious_activity',
    ip,
    userAgent,
    details,
    severity: 'critical'
  })
}
