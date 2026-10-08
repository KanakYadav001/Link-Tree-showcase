const mongoose = require('mongoose');
const { Schema } = mongoose;

const otpVerificationSchema = new Schema(
  {
    identifier: { type: String, required: true, index: true }, // email address or mobile number
    channel: { type: String, enum: ['email', 'sms'], required: true },
    purpose: {
      type: String,
      enum: ['signup', 'login', 'password_reset', 'mobile_change'],
      required: true,
    },

    codeHash: { type: String, required: true }, // never store the raw OTP
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
    consumedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// TTL index — MongoDB auto-deletes the document once expiresAt has passed.
// Keeps this high-write, short-lived collection from growing unbounded.
otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('OtpVerification', otpVerificationSchema);
