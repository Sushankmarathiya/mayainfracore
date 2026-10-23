/**
 * SMS & OTP Service for Maya Infracore
 */

class SMSService {
  /**
   * Send OTP to a mobile number
   * In development/demo, logs the OTP clearly and returns status
   */
  async sendOTP(phone, otp) {
    const message = `Your Maya Infracore verification code is: ${otp}. Valid for 10 minutes. Do not share this with anyone.`;
    
    // Simulate SMS delivery or integrate SMS Gateway (Twilio / Fast2SMS / AWS SNS)
    console.log(`\n======================================================`);
    console.log(`📱 [SMS SERVICE] Sending SMS to: ${phone}`);
    console.log(`🔑 [OTP CODE]: ${otp}`);
    console.log(`💬 Message: ${message}`);
    console.log(`======================================================\n`);

    return {
      success: true,
      message: 'OTP sent successfully',
      debugOtp: process.env.NODE_ENV !== 'production' ? otp : undefined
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

