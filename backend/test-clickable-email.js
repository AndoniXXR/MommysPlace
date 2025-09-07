const { EmailService } = require('./src/services/EmailService')

async function testClickableEmail() {
  console.log('🧪 Testing clickable email links...')
  
  const emailService = new EmailService()
  
  // Test data
  const testEmail = 'andonicarrillo79@gmail.com'
  const testUsername = 'elmero'
  const testToken = 'test_clickable_token_' + Date.now()
  
  console.log(`📧 Sending test email to: ${testEmail}`)
  console.log(`🔗 Test token: ${testToken}`)
  
  const success = await emailService.sendPasswordResetEmail(
    testEmail,
    testUsername,
    testToken
  )
  
  if (success) {
    console.log('✅ Email sent successfully!')
    console.log('📱 Check your email and test both:')
    console.log('   1. Click the button directly')
    console.log('   2. Click the link in the text box')
    console.log('')
    console.log('🔗 Expected URL should be:')
    console.log(`   http://localhost:3000/reset-password?token=${testToken}`)
  } else {
    console.log('❌ Failed to send email')
  }
}

testClickableEmail().catch(console.error)
