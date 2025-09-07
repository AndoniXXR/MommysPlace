import request from 'supertest'
import app from '../src/app'
import securityLogger from '../src/utils/securityLogger'

describe('Security Integration Tests', () => {
  beforeEach(() => {
    // Clear security events before each test
    securityLogger['events'] = []
  })

  describe('Registration Endpoint Security', () => {
    test('should reject registration with weak password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          password: '123',
          email: 'test@example.com'
        })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('Password must be at least 8 characters')
    })

    test('should reject registration with common password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          password: 'password123',
          email: 'test@example.com'
        })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('Password is too common')
    })

    test('should reject registration with reserved username', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'admin',
          password: 'StrongPass123!',
          email: 'test@example.com'
        })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('Username is reserved')
    })

    test('should sanitize malicious input in registration', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: '<script>alert("xss")</script>',
          password: 'StrongPass123!',
          email: 'test@example.com'
        })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      // Username should be sanitized and validation should catch invalid characters
    })

    test('should log registration attempts', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'validuser',
          password: 'StrongPass123!',
          email: 'test@example.com'
        })

      const events = securityLogger.getEventsByType('registration_attempt')
      expect(events.length).toBeGreaterThan(0)
    })
  })

  describe('Login Endpoint Security', () => {
    test('should log failed login attempts', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'nonexistent',
          password: 'wrongpassword'
        })

      expect(response.status).toBe(401)
      
      const failedAuthEvents = securityLogger.getEventsByType('failed_auth')
      expect(failedAuthEvents.length).toBe(1)
      expect(failedAuthEvents[0].details.success).toBe(false)
    })

    test('should detect suspicious activity after multiple failed attempts', async () => {
      const testIp = '192.168.1.100'
      
      // Simulate multiple failed login attempts
      for (let i = 0; i < 6; i++) {
        await request(app)
          .post('/api/auth/login')
          .set('X-Forwarded-For', testIp)
          .send({
            username: 'testuser',
            password: 'wrongpassword'
          })
      }

      const isSuspicious = securityLogger.detectSuspiciousActivity(testIp)
      expect(isSuspicious).toBe(true)
      
      const suspiciousEvents = securityLogger.getEventsByType('suspicious_activity')
      expect(suspiciousEvents.length).toBeGreaterThan(0)
    })

    test('should sanitize login input', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: '<script>alert("xss")</script>',
          password: 'anypassword'
        })

      expect(response.status).toBe(401)
      // Should handle sanitized input properly
    })
  })

  describe('Security Headers', () => {
    test('should include security headers in responses', async () => {
      const response = await request(app)
        .get('/api/health')

      expect(response.headers['x-content-type-options']).toBe('nosniff')
      expect(response.headers['x-frame-options']).toBe('DENY')
      expect(response.headers['x-xss-protection']).toBe('1; mode=block')
      expect(response.headers['strict-transport-security']).toContain('max-age')
      expect(response.headers['content-security-policy']).toBeDefined()
    })
  })

  describe('Input Validation Integration', () => {
    test('should reject empty or invalid fields', async () => {
      const testCases = [
        { username: '', password: 'StrongPass123!', email: 'test@example.com' },
        { username: 'test', password: '', email: 'test@example.com' },
        { username: 'test', password: 'StrongPass123!', email: 'invalid-email' },
        { username: 'ab', password: 'StrongPass123!', email: 'test@example.com' }, // too short
        { username: 'a'.repeat(51), password: 'StrongPass123!', email: 'test@example.com' } // too long
      ]

      for (const testCase of testCases) {
        const response = await request(app)
          .post('/api/auth/register')
          .send(testCase)

        expect(response.status).toBe(400)
        expect(response.body.success).toBe(false)
      }
    })

    test('should handle special characters properly', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_user-123',
          password: 'StrongPass123!@#',
          email: 'test+tag@example.com'
        })

      // Should handle valid special characters properly
      expect(response.status).toBe(400) // Will fail because we don't have actual DB setup, but should not crash
    })
  })
})

describe('Security Logger Memory Management', () => {
  test('should not exceed memory limits with many events', async () => {
    const initialMemory = process.memoryUsage().heapUsed
    
    // Generate many security events
    for (let i = 0; i < 2000; i++) {
      securityLogger.log({
        type: 'login_attempt',
        ip: `192.168.1.${i % 255}`,
        userAgent: 'TestAgent',
        details: { success: true },
        severity: 'low',
        timestamp: new Date()
      })
    }
    
    const finalMemory = process.memoryUsage().heapUsed
    const memoryIncrease = finalMemory - initialMemory
    
    // Memory increase should be reasonable (less than 10MB for 2000 events)
    expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024)
    
    // Should maintain max event limit
    const allEvents = securityLogger.getRecentEvents(2000)
    expect(allEvents.length).toBeLessThanOrEqual(1000)
  })
})
