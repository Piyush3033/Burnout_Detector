import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true
    },
    riskLevel: {
      type: String,
      enum: ['high', 'critical'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    factorContributing: {
      type: String,
      required: true
    },
    secondaryFactors: [{
      type: String
    }],
    recommendedAction: {
      type: String,
      required: true
    },
    burnoutScoreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BurnoutScore'
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    acknowledged: {
      type: Boolean,
      default: false
    },
    acknowledgedAt: {
      type: Date,
      default: null
    },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    severity: {
      type: Number,
      enum: [1, 2, 3], // 1=high, 2=critical, 3=emergency
      required: true
    },
    escalated: {
      type: Boolean,
      default: false
    },
    escalatedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    collection: 'alerts'
  }
);

// Indexes
alertSchema.index({ userId: 1, riskLevel: 1 });
alertSchema.index({ userId: 1, createdAt: -1 });
alertSchema.index({ acknowledged: 1, createdAt: -1 });

// TTL index: auto-delete acknowledged alerts after 90 days
alertSchema.index(
  { acknowledgedAt: 1 },
  { expireAfterSeconds: 7776000, partialFilterExpression: { acknowledged: true } }
);

const Alert = mongoose.model('Alert', alertSchema);

export default Alert;
