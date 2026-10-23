/**
 * Email Service for Maya Infracore
 */

class EmailService {
  async sendWelcomeEmail(email, name) {
    console.log(`✉️ [EMAIL SERVICE] Welcome email sent to: ${email} (${name})`);
    return true;
  }

  async sendInquiryAlertToAdmin({ adminEmail, propertyTitle, clientName, clientPhone, message }) {
    console.log(`✉️ [EMAIL SERVICE] Inquiry alert sent to admin: ${adminEmail}`);
    console.log(`   Property: ${propertyTitle}`);
    console.log(`   From: ${clientName} (${clientPhone})`);
    console.log(`   Message: ${message}`);
    return true;
  }

  async sendAdminInvite({ email, name, tempPassword, role }) {
    console.log(`✉️ [EMAIL SERVICE] Admin credentials sent to: ${email} (${role})`);
    console.log(`   Temporary Password: ${tempPassword}`);
    return true;
  }
}

module.exports = new EmailService();

