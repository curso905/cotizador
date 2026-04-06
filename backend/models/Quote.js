import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema(
  {
    projectType: { type: String, required: true },
    features: [{ type: String }],
    deliveryWeeks: { type: Number, default: 4 },
    estimatedTotal: { type: Number, required: true },
    currency: { type: String, default: 'MXN' },
    contactEmail: { type: String, default: '' },
    status: {
      type: String,
      enum: ['nuevo', 'contactado', 'propuesta', 'ganado', 'perdido'],
      default: 'nuevo',
    },
    followUpNotes: { type: String, default: '' },
    nextFollowUpAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Quote = mongoose.model('Quote', quoteSchema);
