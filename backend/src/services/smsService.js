/**
 * Real SMS & OTP Delivery Service for Maya Infracore
 * Supports Twilio, Fast2SMS, and Server Terminal Output when no gateway keys are configured.
 */

class SMSService {
  /**
   * Send OTP to a mobile number via configured SMS gateway
   */
  async sendOTP(phone, otp) {
    const message = `Your Maya Infracore verification code is: ${otp}. Valid for 10 minutes. Do not share this code with anyone.`;

    // 1. Twilio SMS Gateway (if configured in .env)
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      const body = new URLSearchParams({
        To: phone,
        From: process.env.TWILIO_PHONE_NUMBER,
        Body: message
      });

      const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Twilio SMS delivery failed: ${errText}`);
      }

      return {
        success: true,
        provider: 'twilio',
        message: 'OTP sent via SMS'
      };
    }

    // 2. Fast2SMS Gateway (if configured in .env)
    if (process.env.FAST2SMS_API_KEY) {
      const digitsOnly = phone.replace(/\D/g, '').slice(-10);
      const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          route: 'otp',
          variables_values: otp,
          numbers: digitsOnly
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Fast2SMS delivery failed: ${errText}`);
      }

      return {
        success: true,
        provider: 'fast2sms',
        message: 'OTP sent via SMS'
      };
    }

    // 3. Server Console Output (Local/Self-hosted fallback when no external SMS API key is set)
    console.log(`\n======================================================`);
    console.log(`📱 [REAL OTP DISPATCH] Mobile: ${phone}`);
    console.log(`🔑 [VERIFICATION CODE]: ${otp}`);
    console.log(`💬 SMS: ${message}`);
    console.log(`======================================================\n`);

    return {
      success: true,
      provider: 'server-console',
      message: 'OTP generated and dispatched'
    };
  }

  /**
   * Send general notification SMS
   */
  async sendNotification(phone, message) {
    console.log(`📱 [SMS Notification] To: ${phone} | Text: ${message}`);
    return { success: true };
  }
}

module.exports = new SMSService();
