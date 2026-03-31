const mongoose = require('mongoose');

const dailyAggregationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  avgBurnoutScore: { type: Number, default: 0 },
  maxBurnoutScore: { type: Number, default: 0 },
  minBurnoutScore: { type: Number, default: 0 },
  totalWorkHours: { type: Number, default: 0 },
  averageStressLevel: { type: Number, default: 0 },
  breaksTaken: { type: Number, default: 0 },
  focusScoreAvg: { type: Number, default: 0 },
  riskLevel: { type: String, enum: ['low', 'moderate', 'high', 'critical'], default: 'low' },
  alerts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Alert' }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

dailyAggregationSchema.index({ userId: 1, date: -1 });
dailyAggregationSchema.index({ userId: 1, riskLevel: 1 });

module.exports = mongoose.model('DailyAggregation', dailyAggregationSchema);
