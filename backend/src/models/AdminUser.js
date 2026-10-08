const mongoose = require('mongoose');
const { Schema } = mongoose;

const adminUserSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    mpinHash: { type: String, select: false }, // Mpin Verification, per spec
    mobileNumber: { type: String, trim: true },

    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String, select: false },

    // Internal team is intentionally a SEPARATE collection from the public-facing
    // User model. A public account can never be escalated into this collection
    // by changing a single field — it must be created here directly by another admin.
    role: {
      type: String,
      enum: ['super_admin', 'theme_manager', 'support_agent', 'finance_manager', 'moderator'],
      required: true,
      index: true,
    },
    permissions: [{ type: String }], // fine-grained keys, e.g. 'theme.publish', 'plan.edit', 'user.suspend'

    status: { type: String, enum: ['active', 'suspended'], default: 'active' },

    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: null },

    createdBy: { type: Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdminUser', adminUserSchema);
