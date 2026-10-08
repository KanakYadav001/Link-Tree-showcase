const mongoose = require('mongoose');
const { Schema } = mongoose;

const planSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true }, // e.g. 'premium_india'
    tier: { type: String, enum: ['free', 'premium', 'business', 'enterprise'], required: true, index: true },

    billingOptions: [
      {
        cycle: { type: String, enum: ['monthly', 'yearly'] },
        price: Number,
        currency: { type: String, default: 'INR' },
      },
    ],

    features: { type: Schema.Types.Mixed, default: {} }, // feature-flag map, read by subscription-gating middleware
    region: { type: String, default: 'global' },
    trialDays: { type: Number, default: 0 },

    isActive: { type: Boolean, default: true }, // never hard-deleted while a Subscription references it
    createdBy: { type: Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Plan', planSchema);
