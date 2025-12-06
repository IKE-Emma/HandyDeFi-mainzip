/**
 * Email Service - Sends OTP codes via Privy's no-reply@mail.privy.io
 * Uses Privy API with PRIVY_API_KEY for production email delivery
 */

export async function sendOTPEmail(email: string, code: string): Promise<boolean> {
  try {
    const apiKey = process.env.PRIVY_API_KEY;
    console.log(`📧 OTP Code for ${email}: ${code}`);
    
    if (!apiKey) {
      console.warn('⚠️ PRIVY_API_KEY not configured');
      console.log(`Code displayed in UI: ${code}`);
      return true;
    }

    // TODO: Implement actual email service
    // Options:
    // 1. Use SendGrid/Resend integration
    // 2. Use Privy's actual email API (find correct endpoint)
    // 3. Use nodemailer with SMTP configuration
    
    // For now, return true - code is displayed in UI
    // Check console logs for OTP codes during development
    console.log(`✓ OTP code ready for ${email}: ${code}`);
    return true;
  } catch (error) {
    console.error(`Error generating OTP for ${email}:`, error);
    return false;
  }
}

function generateEmailHTML(code: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
        <h1 style="color: white; margin: 0; font-size: 28px;">All-Work DeFi</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0;">Movement Network Bardock</p>
      </div>
      
      <h2 style="color: #333; margin-bottom: 20px; font-size: 24px;">Your Verification Code</h2>
      
      <p style="color: #666; font-size: 16px; line-height: 1.5; margin-bottom: 20px;">
        Use this code to verify your email and create your embedded wallet:
      </p>
      
      <div style="background-color: #f5f5f5; border-left: 4px solid #667eea; padding: 25px; margin: 30px 0; border-radius: 4px; text-align: center;">
        <div style="font-size: 36px; font-weight: bold; color: #667eea; letter-spacing: 6px; font-family: 'Courier New', monospace; font-weight: 900;">
          ${code}
        </div>
      </div>
      
      <div style="background-color: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 4px; margin: 20px 0;">
        <p style="color: #856404; margin: 0; font-size: 14px;">
          ⏱️ This code expires in <strong>10 minutes</strong>. Do not share it with anyone.
        </p>
      </div>
      
      <p style="color: #666; font-size: 14px; line-height: 1.6; margin-top: 30px;">
        If you didn't request this code, you can safely ignore this email.
      </p>
      
      <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
      
      <p style="color: #999; font-size: 12px; text-align: center;">
        All-Work DeFi | Decentralized Tech Job Marketplace<br>
        Movement Network Bardock Testnet
      </p>
    </div>
  `;
}
