const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },

    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_.]+$/,
      index: true,
    },

    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    emailVerifiedAt: { type: Date, default: null },

    mobileNumber: { type: String, trim: true, sparse: true, unique: true },
    mobileVerifiedAt: { type: Date, default: null },

    passwordHash: { type: String, select: false }, // null for Google-only accounts
    authProviders: [{ type: String, enum: ['email', 'mobile', 'google'] }],
    googleId: { type: String, sparse: true, unique: true },

    otp: { type: String , default: null}, // for mobile/email verification and password reset

    accountType: { type: String, enum: ['personal', 'business'], default: 'personal', index: true },
    country: { type: String, default: 'IN' }, // ISO-3166 alpha-2, drives theme/pricing suggestions
    preferredLanguage: { type: String, default: 'en' },

    status: { type: String, enum: ['active', 'suspended', 'deleted'], default: 'active', index: true },

    // Denormalized access-control cache so every request doesn't have to join Subscription/Plan.
    // Kept in sync by the subscription activation/expiry job.
    subscription: {
      activePlan: { type: Schema.Types.ObjectId, ref: 'Plan', default: null },
      activeSubscription: { type: Schema.Types.ObjectId, ref: 'Subscription', default: null },
      tier: { type: String, enum: ['free', 'premium', 'business', 'enterprise'], default: 'free', index: true },
    },

    profile: { type: Schema.Types.ObjectId, ref: 'Profile', default: null }, // convenience pointer, 1:1

    security: {
      lastLoginAt: { type: Date, default: null },
      lastLoginIp: { type: String, default: null },
      failedLoginAttempts: { type: Number, default: 0 },
      lockedUntil: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ 'subscription.tier': 1, status: 1 });

module.exports = mongoose.model('User', userSchema);
