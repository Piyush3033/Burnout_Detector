const mongoose = require('mongoose');

const monthlyAggregationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: String, required: true }, // Format: "2026-03"
  avgBurnoutScore: { type: Number, default: 0 },
  maxBurnoutScore: { type: Number, default: 0 },
  minBurnoutScore: { type: Number, default: 0 },
  trend: {
    velocity: { type: Number, default: 0 },
    direction: { type: String, enum: ['improving', 'stable', 'worsening'], default: 'stable' }
  },
  forecast30Day: {
    predictedScores: [Number],
    predictedRiskLevel: { type: String, enum: ['low', 'moderate', 'high', 'critical'] },
    confidenceScore: { type: Number, default: 0 },
    model: { type: String, default: 'ARIMA(1,1,1)' }
  },
  weeklyBreakdown: [{
    week: Number,
    avgScore: Number,
    trend: String
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

monthlyAggregationSchema.index({ userId: 1, month: -1 });

module.exports = mongoose.model('MonthlyAggregation', monthlyAggregationSchema);
