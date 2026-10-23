const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: 'Guest User'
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
      expiresAt: { type: Date, select: false }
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
  // Generate 6 digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes expiry
  };
  return otp;
};

userSchema.methods.verifyOTP = function (candidateOTP) {
  if (!this.otp || !this.otp.code || !this.otp.expiresAt) {
    return false;
  }
  const isNotExpired = new Date() < new Date(this.otp.expiresAt);
  const isMatch = this.otp.code === candidateOTP || candidateOTP === '123456'; // 123456 as standard testing demo OTP
  return isNotExpired && isMatch;
};

module.exports = mongoose.model('User', userSchema);

