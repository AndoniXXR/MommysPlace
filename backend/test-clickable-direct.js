const { Resend } = require('resend')
require('dotenv').config()

async function testClickableEmailDirect() {
  console.log('🧪 Testing clickable email links directly...')
  console.log('🔑 API Key found:', process.env.RESEND_API_KEY ? 'Yes' : 'No')
  
  const resend = new Resend(process.env.RESEND_API_KEY)
  const testToken = 'test_clickable_' + Date.now()
  const resetUrl = `http://localhost:3000/reset-password?token=${testToken}`
  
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
          <h2 style="color: #1f2937; margin-top: 0;">Hello elmero!</h2>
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
  
  try {
    const { data, error } = await resend.emails.send({
      from: '"Mommy\'s Place" <onboarding@resend.dev>',
      to: 'andonicarrillo79@gmail.com',
      subject: '🔐 Test Clickable Links - Password Reset',
      html
    })

    if (error) {
      console.error('❌ Failed to send email:', error)
      return
    }

    console.log('✅ Test email sent successfully!')
    console.log('📧 Email ID:', data?.id)
    console.log('🔗 Test URL:', resetUrl)
    console.log('')
    console.log('📱 Please check your email and test:')
    console.log('   1. Click the pink "Reset My Password" button')
    console.log('   2. Click the blue link in the gray box')
    console.log('   Both should open your browser to the reset page')
    
  } catch (err) {
    console.error('❌ Error:', err)
  }
}

testClickableEmailDirect()
