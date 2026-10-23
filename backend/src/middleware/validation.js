const { isValidPhone, isValidEmail, isValidOTP, validatePropertyInput } = require('../utils/validators');

const validateSendOTP = (req, res, next) => {
  const { phone } = req.body;
  if (!phone || !isValidPhone(phone)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid 10-digit mobile number.'
    });
  }
  next();
};

const validateVerifyOTP = (req, res, next) => {
  const { phone, otp } = req.body;
  if (!phone || !isValidPhone(phone)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid mobile number.'
    });
  }
  if (!otp || !isValidOTP(otp)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid 6-digit verification code (OTP).'
    });
  }
  next();
};

const validateAdminLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.'
    });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.'
    });
  }
  next();
};

const validateProperty = (req, res, next) => {
  const { isValid, errors } = validatePropertyInput(req.body);
  if (!isValid) {
    return res.status(400).json({
      success: false,
      message: errors.join(' ')
    });
  }
  next();
};

const validateInquiry = (req, res, next) => {
  const { name, phone, message } = req.body;
  if (!name || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Please provide your full name.'
    });
  }
  if (!phone || !isValidPhone(phone)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid phone number.'
    });
  }
  if (!message || message.trim().length < 5) {
    return res.status(400).json({
      success: false,
      message: 'Inquiry message must be at least 5 characters long.'
    });
  }
  next();
};

module.exports = {
  validateSendOTP,
  validateVerifyOTP,
  validateAdminLogin,
  validateProperty,
  validateInquiry
};

