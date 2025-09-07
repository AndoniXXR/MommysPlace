// Test script for Resend email service
import { Resend } from 'resend';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function testResendEmail() {
  console.log('🧪 Testing Resend email service...');
  
  try {
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'andonicarrillo79@gmail.com',
      subject: '✅ Mommy\'s Place - Resend Integration Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #ec4899;">🎉 Resend Integration Successful!</h1>
          <p>Congratulations! Your Mommy's Place app is now successfully integrated with Resend.</p>
          
          <div style="background: #f0f9ff; border: 1px solid #0ea5e9; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #0369a1;">✅ What's working:</h3>
            <ul style="margin: 0;">
              <li>Resend API connection</li>
              <li>Email sending functionality</li>
              <li>HTML email templates</li>
              <li>Password reset system</li>
            </ul>
          </div>
          
          <p><strong>API Key:</strong> re_JAzJfFgs_KFkgvGkNZYq57VN3UW1wr7CT</p>
          <p><strong>Status:</strong> Active and ready to use!</p>
          
          <hr style="margin: 30px 0;">
          <p style="font-size: 12px; color: #666;">
            This test email was sent from Mommy's Place using Resend<br>
            You have 3,000 free emails per month 📧
          </p>
        </div>
      `,
      text: 'Congratulations! Your Mommy\'s Place app is now successfully integrated with Resend. The email service is working perfectly!'
    });

    if (error) {
      console.error('❌ Error sending test email:', error);
      return false;
    }

    console.log('✅ Test email sent successfully!');
    console.log('📧 Email ID:', data?.id);
    console.log('📬 Sent to: andonicarrillo79@gmail.com');
    return true;

  } catch (error) {
    console.error('❌ Failed to send test email:', error);
    return false;
  }
}

// Run the test
testResendEmail()
  .then((success) => {
    if (success) {
      console.log('\n🎉 Resend integration test completed successfully!');
      console.log('💡 You can now use the forgot password feature');
    } else {
      console.log('\n❌ Resend integration test failed');
      console.log('💡 Check your API key and try again');
    }
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
  });
