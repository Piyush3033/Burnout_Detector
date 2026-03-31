const mongoose = require('mongoose');

const weeklyAggregationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  weekStart: { type: Date, required: true },
  weekEnd: { type: Date, required: true },
  avgBurnoutScore: { type: Number, default: 0 },
  maxBurnoutScore: { type: Number, default: 0 },
  minBurnoutScore: { type: Number, default: 0 },
  trend: {
    velocity: { type: Number, default: 0 },
    direction: { type: String, enum: ['improving', 'stable', 'worsening'], default: 'stable' }
  },
  topFactors: [String],
  dayBreakdown: [{
    date: Date,
    score: Number
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

weeklyAggregationSchema.index({ userId: 1, weekStart: -1 });

module.exports = mongoose.model('WeeklyAggregation', weeklyAggregationSchema);
