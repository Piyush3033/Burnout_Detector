const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: String, unique: true, required: true },
  deviceType: { type: String, enum: ['desktop_windows', 'desktop_mac', 'mobile_ios', 'mobile_android'], required: true },
  deviceName: { type: String, required: true },
  agentVersion: { type: String },
  lastSyncTime: { type: Date, default: Date.now },
  isOnline: { type: Boolean, default: false },
  offlineSyncQueue: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

deviceSchema.index({ userId: 1 });
deviceSchema.index({ deviceId: 1 });
deviceSchema.index({ lastSyncTime: -1 });

module.exports = mongoose.model('Device', deviceSchema);
