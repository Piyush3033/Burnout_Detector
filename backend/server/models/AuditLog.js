const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { 
    type: String, 
    enum: ['LOGIN', 'LOGOUT', 'VIEW_USER_DATA', 'UPDATE_SETTINGS', 'EXPORT_DATA', 'ENABLE_USER', 'DISABLE_USER', 'DELETE_USER'],
    required: true
  },
  resource: { type: String },
  resourceId: { type: mongoose.Schema.Types.ObjectId },
  changes: mongoose.Schema.Types.Mixed,
  ipAddress: { type: String },
  userAgent: { type: String },
  status: { type: String, enum: ['success', 'failure'], default: 'success' },
  timestamp: { type: Date, default: Date.now },
  organizationId: { type: mongoose.Schema.Types.ObjectId }
});

auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ organizationId: 1, timestamp: -1 });
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 }); // 90 days TTL

module.exports = mongoose.model('AuditLog', auditLogSchema);
