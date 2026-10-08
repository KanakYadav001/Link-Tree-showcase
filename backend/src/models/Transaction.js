const mongoose = require('mongoose');
const { Schema } = mongoose;

const transactionSchema = new Schema(
  {
    payer: { type: Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    paymentId : {type : String},
    // Polymorphic: a Transaction pays for EITHER an Order (storefront checkout) OR
    // a Subscription (plan billing) — never both. onModel drives which collection
    // `for` populates against; reserved for this genuine either/or case only.
    onModel: { type: String, enum: ['Order', 'Subscription'], required: true },
    for: { type: Schema.Types.ObjectId, required: true, refPath: 'onModel' },
    signature: {type: String},
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    gateway: { type: String, enum: ['razorpay', 'stripe'], required: true },
    gatewayTransactionId: { type: String, index: true },

    status: { type: String, enum: ['initiated', 'succeeded', 'failed', 'refunded'], default: 'initiated', index: true },
    failureReason: String,

    // Immutable snapshot of gateway response fields kept for reconciliation/audit —
    // never used as a live source, only ever read back.
    gatewayMeta: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

transactionSchema.index({ onModel: 1, for: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);



