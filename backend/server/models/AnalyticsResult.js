import mongoose from 'mongoose';

const analyticsResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    },
    trend7Day: {
      scoreHistory: [Number],
      trend: {
        type: String,
        enum: ['improving', 'stable', 'worsening']
      },
      velocity: Number, // Rate of change
      avgScore: Number
    },
    trend30Day: {
      scoreHistory: [Number],
      trend: {
        type: String,
        enum: ['improving', 'stable', 'worsening']
      },
      velocity: Number,
      avgScore: Number
    },
    forecast30Day: {
      predictedScores: [Number],
      predictedRiskLevel: String,
      confidenceScore: Number,
      regressionModel: String,
      predictionDate: Date
    },
    activityPatterns: {
      avgDailyHours: Number,
      peakStressTime: String,
      breakFrequency: Number,
      focusScore: Number,
      weekdayAvg: Number,
      weekendAvg: Number
    },
    weeklyMetrics: {
      monday: Number,
      tuesday: Number,
      wednesday: Number,
      thursday: Number,
      friday: Number,
      saturday: Number,
      sunday: Number
    },
    topFactors: [{
      factor: String,
      contribution: Number,
      trend: String
    }]
  },
  {
    collection: 'analytics_results'
  }
);

// Indexes
analyticsResultSchema.index({ userId: 1, timestamp: -1 });

// TTL index: keep analytics for 1 year
analyticsResultSchema.index(
  { timestamp: 1 },
  { expireAfterSeconds: 31536000 }
);

const AnalyticsResult = mongoose.model('AnalyticsResult', analyticsResultSchema);

export default AnalyticsResult;
