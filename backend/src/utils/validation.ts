export const validateEmail = (email: string): boolean => {
  // RFC 5322 compliant email regex (simplified but more secure)
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
  return emailRegex.test(email) && email.length <= 254 && email.length >= 5
}

export const validateUsername = (username: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = []
  
  if (!username) {
    errors.push('Username is required')
    return { valid: false, errors }
  }
  
  if (username.length < 3) {
    errors.push('Username must be at least 3 characters long')
  }
  
  if (username.length > 30) {
    errors.push('Username must be less than 30 characters')
  }
  
  // Only allow alphanumeric, underscore, and hyphen
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    errors.push('Username can only contain letters, numbers, underscores, and hyphens')
  }
  
  // Prevent reserved usernames
  const reservedUsernames = ['admin', 'root', 'system', 'api', 'null', 'undefined', 'test', 'guest']
  if (reservedUsernames.includes(username.toLowerCase())) {
    errors.push('This username is reserved and cannot be used')
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

export const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = []
  
  if (!password) {
    errors.push('Password is required')
    return { valid: false, errors }
  }
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long')
  }
  
  if (password.length > 128) {
    errors.push('Password must be less than 128 characters')
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }
  
  if (!/(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one number')
  }
  
  if (!/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\?])/.test(password)) {
    errors.push('Password must contain at least one special character')
  }
  
  // Check for common weak passwords
  const commonPasswords = [
    'password', '123456', 'qwerty', 'abc123', 'password123', '12345678',
    'admin', 'letmein', 'welcome', 'monkey', '1234567890', 'password1'
  ]
  if (commonPasswords.includes(password.toLowerCase())) {
    errors.push('Password is too common. Please choose a more secure password')
  }
  
  // Check for sequential patterns
  if (/123456|abcdef|qwerty/i.test(password)) {
    errors.push('Password contains common sequential patterns')
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

// Sanitize input to prevent XSS and injection attacks
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return ''
  
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/['"]/g, '') // Remove quotes
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim() // Remove whitespace
    .substring(0, 1000) // Limit length
}

// Validate and sanitize user registration data
export const validateRegistrationData = (username: string, email: string, password: string) => {
  const errors: string[] = []
  
  // Sanitize inputs
  const sanitizedUsername = sanitizeInput(username)
  const sanitizedEmail = sanitizeInput(email)
  
  // Validate username
  const usernameValidation = validateUsername(sanitizedUsername)
  if (!usernameValidation.valid) {
    errors.push(...usernameValidation.errors)
  }
  
  // Validate email
  if (!validateEmail(sanitizedEmail)) {
    errors.push('Invalid email format')
  }
  
  // Validate password
  const passwordValidation = validatePassword(password)
  if (!passwordValidation.valid) {
    errors.push(...passwordValidation.errors)
  }
  
  return {
    valid: errors.length === 0,
    errors,
    sanitizedData: {
      username: sanitizedUsername,
      email: sanitizedEmail,
      password // Don't sanitize password, it needs to be preserved exactly
    }
  }
}