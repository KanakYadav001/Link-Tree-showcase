const mongoose = require('mongoose');
const { Schema } = mongoose;

const ticketMessageSchema = new Schema(
  {
    // Either the raising User or a responding AdminUser — no independent identity
    // or query pattern of its own, so it's embedded rather than a separate collection.
    authorType: { type: String, enum: ['User', 'AdminUser'], required: true },
    author: { type: Schema.Types.ObjectId, required: true, refPath: 'authorType' },
    body: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const supportTicketSchema = new Schema(
  {
    raisedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'AdminUser', default: null, index: true },

    subject: { type: String, required: true },
    category: { type: String, enum: ['billing', 'technical', 'theme', 'account', 'other'], default: 'other' },
    priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
    status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open', index: true },

    messages: [ticketMessageSchema],
  },
  { timestamps: true }
);

supportTicketSchema.index({ status: 1, priority: -1, createdAt: 1 });

module.exports = mongoose.model('SupportTicket', supportTicketSchema);
