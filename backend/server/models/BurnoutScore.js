import mongoose from 'mongoose';

const burnoutScoreSchema = new mongoose.Schema(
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
    workHoursScore: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    stressLevelScore: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    sleepQualityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    breakFrequencyScore: {
      type: Number,
      required: true,
      min: 0,
      max: 10
    },
    focusScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    overallBurnoutScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    riskLevel: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical'],
      required: true
    },
    calculation: {
      formula: String,
      weights: {
        workHours: { type: Number, default: 0.2 },
        stress: { type: Number, default: 0.25 },
        sleep: { type: Number, default: 0.25 },
        breaks: { type: Number, default: 0.15 },
        focus: { type: Number, default: 0.15 }
      }
    },
    sourceData: {
      activityLogCount: Number,
      aggregationMethod: String, // 'hourly', 'daily', 'custom'
      dataPoints: Number
    }
  },
  {
    collection: 'burnout_scores',
    timestamps: false
  }
);

// Compound indexes
burnoutScoreSchema.index({ userId: 1, timestamp: -1 });
burnoutScoreSchema.index({ userId: 1, riskLevel: 1 });

// Static method to get latest score
burnoutScoreSchema.statics.getLatestScore = async function (userId) {
  return this.findOne({ userId })
    .sort({ timestamp: -1 })
    .limit(1);
};

// Static method to get score trend
burnoutScoreSchema.statics.getScoreTrend = async function (userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    userId,
    timestamp: { $gte: startDate }
  }).sort({ timestamp: 1 });
};

const BurnoutScore = mongoose.model('BurnoutScore', burnoutScoreSchema);

export default BurnoutScore;
