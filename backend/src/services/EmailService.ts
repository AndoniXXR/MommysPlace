import { Resend } from 'resend'

export interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export class EmailService {
  private resend: Resend

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY)
    console.log('📧 Email service (Resend) initialized')
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const { data, error } = await this.resend.emails.send({
        from: `"Mommy's Place" <onboarding@resend.dev>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text
      })

      if (error) {
        console.error('❌ Failed to send email:', error)
        return false
      }

      console.log('📧 Email sent successfully:', data?.id)
      return true
    } catch (error) {
      console.error('❌ Failed to send email:', error)
      return false
    }
  }

  async sendPasswordResetEmail(email: string, username: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`
    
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

    const text = `
Password Reset Request - Mommy's Place

Hello ${username}!

We received a request to reset your password for your Mommy's Place account.

Please visit this link to reset your password:
${resetUrl}

Security Notice:
- This link expires in 1 hour
- If you didn't request this, please ignore this email  
- Never share this link with anyone

Need help? Contact our support team.

---
This is an automated message from Mommy's Place
Please do not reply to this email
    `

    return this.sendEmail({
      to: email,
      subject: '🔐 Reset Your Password - Mommy\'s Place',
      html,
      text
    })
  }

  // Method to test email service
  async sendTestEmail(to: string): Promise<boolean> {
    return this.sendEmail({
      to,
      subject: '✅ Email Service Test - Mommy\'s Place',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #ec4899;">✅ Email Service is Working!</h1>
          <p>This is a test email from Mommy's Place using <strong>Resend</strong>.</p>
          <p>If you received this email, the integration is working correctly!</p>
          <hr style="margin: 20px 0;">
          <p style="font-size: 12px; color: #666;">Sent via Resend API</p>
        </div>
      `,
      text: 'Email service is working! This is a test email from Mommy\'s Place using Resend.'
    })
  }
}
