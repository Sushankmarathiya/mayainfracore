const mongoose = require('mongoose');
const crypto = require('crypto');

const hashOTP = (otp) => crypto.createHash('sha256').update(String(otp)).digest('hex');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: ''
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true
    },
    avatar: {
      type: String,
      default: ''
    },
    role: {
      type: String,
      enum: ['user'],
      default: 'user'
    },
    otp: {
      code: { type: String, select: false },
      expiresAt: { type: Date, select: false },
      sentAt: { type: Date, select: false },
      attempts: { type: Number, default: 0, select: false }
    },
    savedProperties: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property'
      }
    ],
    preferences: {
      preferredCities: [{ type: String }],
      propertyTypes: [{ type: String }],
      budgetMin: { type: Number, default: 0 },
      budgetMax: { type: Number, default: 100000000 },
      notificationsEnabled: { type: Boolean, default: true }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastLogin: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

userSchema.methods.generateOTP = function () {
  // Cryptographically secure 6-digit OTP
  const otp = crypto.randomInt(100000, 1000000).toString();
  this.otp = {
    code: hashOTP(otp),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes expiry
    sentAt: new Date(),
    attempts: 0
  };
  return otp;
};

userSchema.methods.verifyOTP = function (candidateOTP) {
  if (!this.otp || !this.otp.code || !this.otp.expiresAt) {
    return { valid: false, reason: 'No active OTP found. Please request a new code.' };
  }
  if ((this.otp.attempts || 0) >= 5) {
    return { valid: false, reason: 'Too many failed attempts. Please request a new OTP.' };
  }
  if (new Date() >= new Date(this.otp.expiresAt)) {
    return { valid: false, reason: 'OTP has expired. Please request a new code.' };
  }

  const candidateHash = Buffer.from(hashOTP(String(candidateOTP).trim()), 'utf8');
  const storedHash = Buffer.from(this.otp.code, 'utf8');
  if (candidateHash.length !== storedHash.length) {
    return { valid: false, reason: 'Invalid verification code.' };
  }

  const isMatch = crypto.timingSafeEqual(candidateHash, storedHash);
  if (!isMatch) {
    return { valid: false, reason: 'Invalid verification code. Please check and try again.' };
  }

  return { valid: true };
};

module.exports = mongoose.model('User', userSchema);
