import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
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
      index: true,
      expires: 7776000 // TTL: 90 days
    },
    keyboardEvents: {
      type: Number,
      default: 0,
      min: 0
    },
    mouseEvents: {
      type: Number,
      default: 0,
      min: 0
    },
    activeWindow: {
      type: String,
      default: null
    },
    cpuUsage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    memoryUsage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    isBreakTime: {
      type: Boolean,
      default: false
    },
    breakDuration: {
      type: Number, // in minutes
      default: 0,
      min: 0
    },
    isWorkingHours: {
      type: Boolean,
      default: true
    },
    activityIntensity: {
      type: Number, // 0-10 scale
      default: 5,
      min: 0,
      max: 10
    }
  },
  {
    collection: 'activity_logs',
    timestamps: false
  }
);

// Compound index for efficient queries
activityLogSchema.index({ userId: 1, timestamp: -1 });
activityLogSchema.index({ userId: 1, isBreakTime: 1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

export default ActivityLog;
