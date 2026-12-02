const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    profile: { type: Schema.Types.ObjectId, ref: 'Profile', required: true, index: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }, // denormalized for "my products" queries without populate

    title: { type: String, required: true, trim: true },
    description: String,
    images: [String],
    imagePosition: {
      x: { type: Number, min: 0, max: 100, default: 50 },
      y: { type: Number, min: 0, max: 100, default: 50 },
      scale: { type: Number, min: 1, max: 3, default: 1 },
    },

    type: { type: String, enum: ['physical', 'digital', 'service'], required: true },
    price: { type: Number, required: true },
    discountPrice: Number,
    currency: { type: String, default: 'INR' },

    stock: { type: Number, default: null }, // null = unlimited (digital/service); 0 would look perpetually out of stock
    category: String,
    tags: [String],

    isFeatured: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false }, // never hard-deleted once it has Order history — see Order.items snapshot
    order: { type: Number, default: 0 },

    digitalAssetUrl: String, // digital products only

    // Denormalized read cache — source of truth is Order/Transaction history.
    salesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ profile: 1, isHidden: 1, order: 1 });

module.exports = mongoose.model('Product', productSchema);
