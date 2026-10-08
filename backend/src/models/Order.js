const mongoose = require('mongoose');
const { Schema } = mongoose;

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true }, // may become dangling if the product is later deleted — acceptable, see below
    nameSnapshot: { type: String, required: true },
    priceSnapshot: { type: Number, required: true },
    quantity: { type: Number, default: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    profile: { type: Schema.Types.ObjectId, ref: 'Profile', required: true, index: true },
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
   
    buyer: { name: String, phone: String, email: String }, // guest checkout — no account required

    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },

    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending', index: true },
    transaction: { type: Schema.Types.ObjectId, ref: 'Transaction', default: null },

    orderStatus: { type: String, enum: ['new', 'processing', 'completed', 'cancelled'], default: 'new' },
    deliveryInfo: { address: String, notes: String },
    invoiceUrl: String,
  },
  { timestamps: true }
);

// Matches the seller dashboard's primary query — filter by status, newest first —
// with no full collection scan.
orderSchema.index({ seller: 1, orderStatus: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
