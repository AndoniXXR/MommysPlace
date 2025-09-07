require('dotenv').config()
const mysql = require('mysql2/promise')
const { Resend } = require('resend')

async function testResetWithValidation() {
  console.log('🧪 Testing password reset with validation...')
  
  // 1. Create database connection
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3307,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'hola123',
    database: process.env.DB_NAME || 'mommyapp'
  })
  
  const email = 'andonicarrillo79@gmail.com'
  const username = 'elmero'
  
  try {
    // 2. Find user
    console.log('👤 Finding user...')
    const [users] = await connection.execute(
      'SELECT id, username, email FROM users WHERE email = ?',
      [email]
    )
    
    if (!users || users.length === 0) {
      console.log('❌ User not found')
      return
    }
    
    const user = users[0]
    console.log('✅ User found:', user.id, user.username, user.email)
    
    // 3. Generate reset token
    console.log('🔑 Generating reset token...')
    const crypto = require('crypto')
    const resetToken = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    
    // 4. Store token in database
    console.log('💾 Storing token in database...')
    await connection.execute(
      'DELETE FROM password_reset_tokens WHERE user_id = ?',
      [user.id]
    )
    
    // Generate UUID for the token ID
    const tokenId = crypto.randomUUID()
    
    await connection.execute(
      'INSERT INTO password_reset_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      [tokenId, user.id, resetToken, expiresAt]
    )
    
    console.log('✅ Token stored:', resetToken)
    
    // 5. Send email with enhanced UI
    console.log('📧 Sending email with NEW enhanced UI...')
    const resend = new Resend(process.env.RESEND_API_KEY)
    const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Password Reset - Mommy's Place</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; background: #f3f4f6; padding: 20px;">
        <div style="background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #ec4899, #8b5cf6); color: white; padding: 30px 20px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">🏠 Mommy's Place</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Password Reset Request</p>
          </div>
          
          <!-- Content -->
          <div style="padding: 30px;">
            <h2 style="color: #1f2937; margin-top: 0;">Hello ${username}!</h2>
            <p>We received a request to reset your password for your Mommy's Place account.</p>
            <p>Click the button below to create a new password:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="display: inline-block; background: #ec4899; color: white !important; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Reset My Password</a>
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <div style="background: #f1f5f9; padding: 12px; border-radius: 4px; word-break: break-all; font-family: monospace; border: 1px solid #e2e8f0;">
              <a href="${resetUrl}" style="color: #3b82f6; text-decoration: none;">${resetUrl}</a>
            </div>
            
            <div style="background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <strong>⚠️ Security Notice:</strong>
              <ul style="margin: 10px 0;">
                <li>This link expires in <strong>1 hour</strong></li>
                <li>If you didn't request this, please ignore this email</li>
                <li>Never share this link with anyone</li>
              </ul>
            </div>
            
            <div style="background: #f0f9ff; border: 1px solid #7dd3fc; color: #0369a1; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <strong>🆕 New Features:</strong>
              <ul style="margin: 10px 0;">
                <li>Enhanced password validation with strength indicator</li>
                <li>Prevention of reusing your current password</li>
                <li>Real-time password requirements feedback</li>
              </ul>
            </div>
            
            <p>Need help? Contact our support team.</p>
          </div>
          
          <!-- Footer -->
          <div style="background: #f8f9fa; padding: 20px; font-size: 12px; color: #666; text-align: center;">
            <p>This is an automated message from Mommy's Place</p>
            <p>Please do not reply to this email</p>
          </div>
        </div>
      </body>
      </html>
    `
    
    const { data, error } = await resend.emails.send({
      from: '"Mommy\'s Place" <onboarding@resend.dev>',
      to: email,
      subject: '🔐 Enhanced Password Reset - Mommy\'s Place',
      html
    })

    if (error) {
      console.error('❌ Failed to send email:', error)
      return
    }

    console.log('✅ Enhanced email sent successfully!')
    console.log('📧 Email ID:', data?.id)
    console.log('🔗 Reset URL:', resetUrl)
    console.log('')
    console.log('🎉 NEW FEATURES READY:')
    console.log('   ✅ Password strength indicator')
    console.log('   ✅ Real-time validation feedback') 
    console.log('   ✅ Same password prevention')
    console.log('   ✅ All same requirements as registration')
    console.log('')
    console.log('📱 Click the link to test the enhanced UI!')
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await connection.end()
  }
}

testResetWithValidation()
