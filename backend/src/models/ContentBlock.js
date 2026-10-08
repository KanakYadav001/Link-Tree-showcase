const mongoose = require('mongoose');
const { Schema } = mongoose;

const contentBlockSchema = new Schema(
  {
    profile: { type: Schema.Types.ObjectId, ref: 'Profile', required: true, index: true },
    type: {
      type: String,
      enum: ['about', 'featured_links', 'social', 'product', 'contact_form', 'gallery', 'video', 'testimonial', 'event', 'booking'],
      required: true,
    },
    order: { type: Number, default: 0},
    isVisible: { type: Boolean, default: true },
    config: { type: Schema.Types.Mixed, default: {} }, // block-specific payload — a gallery and a booking block don't share a shape
  },
  { timestamps: true }
);

contentBlockSchema.index({ profile: 1, order: 1 }); // keeps the block list an already-sorted read

module.exports = mongoose.model('ContentBlock', contentBlockSchema);
