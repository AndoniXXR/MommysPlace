import securityLogger, { logLoginAttempt, logRegistrationAttempt, logSuspiciousActivity } from '../src/utils/securityLogger'

describe('Security Logger Tests', () => {
  beforeEach(() => {
    // Clear events before each test
    securityLogger['events'] = []
  })

  test('should log security events correctly', () => {
    const testEvent = {
      type: 'login_attempt' as const,
      userId: 'test-user-123',
      ip: '192.168.1.1',
      userAgent: 'Test Agent',
      details: { success: true },
      severity: 'low' as const
    }

    securityLogger.log(testEvent)
    
    const recentEvents = securityLogger.getRecentEvents(1)
    expect(recentEvents.length).toBe(1)
    expect(recentEvents[0].type).toBe('login_attempt')
    expect(recentEvents[0].userId).toBe('test-user-123')
    expect(recentEvents[0].ip).toBe('192.168.1.1')
  })

  test('should detect suspicious activity', () => {
    const testIp = '192.168.1.100'
    
    // Simulate multiple failed login attempts
    for (let i = 0; i < 6; i++) {
      logLoginAttempt(testIp, 'Test Agent', undefined, false)
    }
    
    const isSuspicious = securityLogger.detectSuspiciousActivity(testIp)
    expect(isSuspicious).toBe(true)
  })

  test('should not flag normal activity as suspicious', () => {
    const testIp = '192.168.1.200'
    
    // Simulate normal activity
    logLoginAttempt(testIp, 'Test Agent', 'user123', true)
    logLoginAttempt(testIp, 'Test Agent', undefined, false) // One failure is normal
    
    const isSuspicious = securityLogger.detectSuspiciousActivity(testIp)
    expect(isSuspicious).toBe(false)
  })

  test('should filter events by type', () => {
    logLoginAttempt('192.168.1.1', 'Agent1', 'user1', true)
    logRegistrationAttempt('192.168.1.2', 'Agent2', 'newuser', true)
    logLoginAttempt('192.168.1.3', 'Agent3', 'user2', false)
    
    const loginEvents = securityLogger.getEventsByType('login_attempt')
    const registrationEvents = securityLogger.getEventsByType('registration_attempt')
    const failedAuthEvents = securityLogger.getEventsByType('failed_auth')
    
    expect(loginEvents.length).toBe(1)
    expect(registrationEvents.length).toBe(1)
    expect(failedAuthEvents.length).toBe(1)
  })

  test('should filter events by IP', () => {
    const testIp = '192.168.1.50'
    
    logLoginAttempt(testIp, 'Agent1', 'user1', true)
    logLoginAttempt('192.168.1.51', 'Agent2', 'user2', true)
    logRegistrationAttempt(testIp, 'Agent1', 'newuser', true)
    
    const eventsForIp = securityLogger.getEventsByIp(testIp)
    expect(eventsForIp.length).toBe(2)
    expect(eventsForIp.every(event => event.ip === testIp)).toBe(true)
  })

  test('should maintain maximum event limit', () => {
    const maxEvents = 1000
    
    // Log more than max events
    for (let i = 0; i < maxEvents + 100; i++) {
      logLoginAttempt('192.168.1.1', 'Agent', `user${i}`, true)
    }
    
    const allEvents = securityLogger.getRecentEvents(maxEvents + 100)
    expect(allEvents.length).toBeLessThanOrEqual(maxEvents)
  })
})

describe('Security Logger Helper Functions', () => {
  beforeEach(() => {
    securityLogger['events'] = []
  })

  test('logLoginAttempt should create correct event structure', () => {
    logLoginAttempt('192.168.1.1', 'TestAgent', 'user123', true)
    
    const events = securityLogger.getRecentEvents(1)
    expect(events[0].type).toBe('login_attempt')
    expect(events[0].severity).toBe('low')
    expect(events[0].details.success).toBe(true)
  })

  test('logLoginAttempt for failures should create failed_auth event', () => {
    logLoginAttempt('192.168.1.1', 'TestAgent', undefined, false)
    
    const events = securityLogger.getRecentEvents(1)
    expect(events[0].type).toBe('failed_auth')
    expect(events[0].severity).toBe('medium')
    expect(events[0].details.success).toBe(false)
  })

  test('logRegistrationAttempt should create correct event structure', () => {
    logRegistrationAttempt('192.168.1.1', 'TestAgent', 'newuser', true)
    
    const events = securityLogger.getRecentEvents(1)
    expect(events[0].type).toBe('registration_attempt')
    expect(events[0].details.username).toBe('newuser')
    expect(events[0].details.success).toBe(true)
  })

  test('logSuspiciousActivity should create critical severity event', () => {
    logSuspiciousActivity('192.168.1.1', 'TestAgent', { reason: 'Multiple failed attempts' })
    
    const events = securityLogger.getRecentEvents(1)
    expect(events[0].type).toBe('suspicious_activity')
    expect(events[0].severity).toBe('critical')
    expect(events[0].details.reason).toBe('Multiple failed attempts')
  })
})
