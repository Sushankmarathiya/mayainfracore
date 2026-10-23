/**
 * Helper validators for Maya Infracore
 */

const isValidPhone = (phone) => {
  if (!phone) return false;
  // Normalize string and check if it contains 10-15 digits
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  return cleaned.length >= 10 && cleaned.length <= 15 && /^\d+$/.test(cleaned);
};

const isValidEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

const isValidOTP = (otp) => {
  return typeof otp === 'string' && /^\d{6}$/.test(otp.trim());
};

const validatePropertyInput = (data) => {
  const errors = [];
  if (!data.title || data.title.trim().length < 3) {
    errors.push('Property title must be at least 3 characters.');
  }
  if (!data.description || data.description.trim().length < 10) {
    errors.push('Property description must be at least 10 characters.');
  }
  if (data.price === undefined || data.price === null || Number(data.price) <= 0) {
    errors.push('Property price must be greater than zero.');
  }
  if (!data.location || !data.location.address || !data.location.city) {
    errors.push('Property location requires at least address and city.');
  }
  if (!data.features || !data.features.carpetAreaSqFt || Number(data.features.carpetAreaSqFt) <= 0) {
    errors.push('Carpet area in sq ft is required.');
  }
  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  isValidPhone,
  isValidEmail,
  isValidOTP,
  validatePropertyInput
};

