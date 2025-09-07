import { validateRegistrationData, validatePassword, sanitizeInput } from '../src/utils/validation'

describe('Security Validation Tests', () => {
  describe('Password Validation', () => {
    test('should reject weak passwords', () => {
      const weakPasswords = [
        'password',
        '123456',
        'qwerty',
        'abc123',
        'short',
        'NoNumbers!',
        'nonumbers123',
        'NOLOWERCASE123!',
        'password123'
      ]

      weakPasswords.forEach(password => {
        const result = validatePassword(password)
        expect(result.valid).toBe(false)
        expect(result.errors.length).toBeGreaterThan(0)
      })
    })

    test('should accept strong passwords', () => {
      const strongPasswords = [
        'MyStr0ng!P@ssw0rd',
        'Secur3#Testing!',
        'C0mpl3x&V@lid!',
        'Un1qu3$Str0ng#'
      ]

      strongPasswords.forEach(password => {
        const result = validatePassword(password)
        expect(result.valid).toBe(true)
        expect(result.errors.length).toBe(0)
      })
    })

    test('should reject sequential patterns', () => {
      const sequentialPasswords = [
        'Abcdef123!',
        'Qwerty123!',
        'Pass123456!'
      ]

      sequentialPasswords.forEach(password => {
        const result = validatePassword(password)
        expect(result.valid).toBe(false)
        expect(result.errors.some(e => e.includes('sequential'))).toBe(true)
      })
    })
  })

  describe('Input Sanitization', () => {
    test('should remove dangerous characters', () => {
      const dangerousInputs = [
        '<script>alert("xss")</script>',
        'javascript:alert("xss")',
        'onload="alert(1)"',
        "'; DROP TABLE users; --",
        '<img src=x onerror=alert(1)>'
      ]

      dangerousInputs.forEach(input => {
        const sanitized = sanitizeInput(input)
        expect(sanitized).not.toContain('<')
        expect(sanitized).not.toContain('>')
        expect(sanitized).not.toContain("'")
        expect(sanitized).not.toContain('"')
        expect(sanitized.toLowerCase()).not.toContain('javascript:')
        expect(sanitized.toLowerCase()).not.toContain('onload=')
      })
    })

    test('should preserve safe content', () => {
      const safeInputs = [
        'validusername123',
        'user@example.com',
        'Normal text content',
        'User-Name_123'
      ]

      safeInputs.forEach(input => {
        const sanitized = sanitizeInput(input)
        expect(sanitized.length).toBeGreaterThan(0)
        expect(sanitized).not.toContain('<')
        expect(sanitized).not.toContain('>')
      })
    })

    test('should limit input length', () => {
      const longInput = 'a'.repeat(2000) // Very long input
      const sanitized = sanitizeInput(longInput)
      expect(sanitized.length).toBeLessThanOrEqual(1000)
    })
  })

  describe('Registration Data Validation', () => {
    test('should validate complete registration data', () => {
      const validData = {
        username: 'validuser123',
        email: 'user@example.com',
        password: 'Str0ng!P@ssw0rd'
      }

      const result = validateRegistrationData(validData.username, validData.email, validData.password)
      expect(result.valid).toBe(true)
      expect(result.errors.length).toBe(0)
      expect(result.sanitizedData.username).toBe(validData.username)
      expect(result.sanitizedData.email).toBe(validData.email)
    })

    test('should reject invalid registration data', () => {
      const invalidData = [
        { username: 'ab', email: 'user@example.com', password: 'Str0ng!P@ssw0rd' }, // short username
        { username: 'validuser', email: 'invalid-email', password: 'Str0ng!P@ssw0rd' }, // invalid email
        { username: 'validuser', email: 'user@example.com', password: 'weak' }, // weak password
        { username: 'admin', email: 'user@example.com', password: 'Str0ng!P@ssw0rd' }, // reserved username
      ]

      invalidData.forEach(data => {
        const result = validateRegistrationData(data.username, data.email, data.password)
        expect(result.valid).toBe(false)
        expect(result.errors.length).toBeGreaterThan(0)
      })
    })

    test('should sanitize dangerous registration data', () => {
      const dangerousData = {
        username: '<script>alert(1)</script>user',
        email: 'user@example.com"onload="alert(1)',
        password: 'Str0ng!P@ssw0rd'
      }

      const result = validateRegistrationData(dangerousData.username, dangerousData.email, dangerousData.password)
      expect(result.sanitizedData.username).not.toContain('<')
      expect(result.sanitizedData.username).not.toContain('>')
      expect(result.sanitizedData.email).not.toContain('"')
      expect(result.sanitizedData.email).not.toContain('onload')
    })

    test('should reject reserved usernames', () => {
      const reservedUsernames = ['admin', 'root', 'system', 'api', 'null', 'undefined']

      reservedUsernames.forEach(username => {
        const result = validateRegistrationData(username, 'user@example.com', 'Str0ng!P@ssw0rd')
        expect(result.valid).toBe(false)
        expect(result.errors.some(e => e.includes('reserved'))).toBe(true)
      })
    })
  })
})

describe('Security Edge Cases', () => {
  test('should handle null and undefined inputs', () => {
    expect(() => sanitizeInput(null as any)).not.toThrow()
    expect(() => sanitizeInput(undefined as any)).not.toThrow()
    expect(sanitizeInput(null as any)).toBe('')
    expect(sanitizeInput(undefined as any)).toBe('')
  })

  test('should handle empty strings', () => {
    const result = validatePassword('')
    expect(result.valid).toBe(false)
    expect(result.errors.some(e => e.includes('required'))).toBe(true)
  })

  test('should handle special characters in usernames correctly', () => {
    const usernames = [
      'user@name', // invalid
      'user name', // invalid
      'user-name', // valid
      'user_name', // valid
      'user123', // valid
    ]

    const validUsernames = ['user-name', 'user_name', 'user123']
    const invalidUsernames = ['user@name', 'user name']

    validUsernames.forEach(username => {
      const result = validateRegistrationData(username, 'user@example.com', 'Str0ng!P@ssw0rd')
      expect(result.valid).toBe(true)
    })

    invalidUsernames.forEach(username => {
      const result = validateRegistrationData(username, 'user@example.com', 'Str0ng!P@ssw0rd')
      expect(result.valid).toBe(false)
    })
  })
})
