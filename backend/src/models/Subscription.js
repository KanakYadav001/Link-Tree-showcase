const mongoose = require('mongoose');
const { Schema } = mongoose;

const subscriptionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plan: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },

    // Every user gets a Subscription row from signup, even on the free plan (Flow C.1),
    // so premium-gating logic never has to special-case "no subscription found."
    status: { type: String, enum: ['active', 'trialing', 'past_due', 'cancelled', 'expired'], default: 'active', index: true },
    cycle: { type: String, enum: ['monthly', 'yearly', 'free'], default: 'free' },

    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: { type: Date, default: null },
    autoRenew: { type: Boolean, default: true },
    cancelledAt: { type: Date, default: null },

    gatewayCustomerId: { type: String, default: null }, // Razorpay/Stripe customer reference
  },
  { timestamps: true }
);

subscriptionSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);
