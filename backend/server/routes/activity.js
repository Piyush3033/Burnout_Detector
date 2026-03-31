const express = require('express');
const router = express.Router();
const ActivityLog = require('../models/ActivityLog');
const Device = require('../models/Device');

// Submit single activity log
router.post('/submit', async (req, res) => {
  try {
    const { userId, deviceId, timestamp, keyboardEvents, mouseEvents, activeWindow, breakDuration, cpuUsage, memoryUsage, focusScore } = req.body;

    const activityLog = new ActivityLog({
      userId,
      deviceId,
      timestamp: new Date(timestamp),
      keyboardEvents: keyboardEvents || 0,
      mouseEvents: mouseEvents || 0,
      activeWindow: activeWindow || '',
      breakDuration: breakDuration || 0,
      cpuUsage: cpuUsage || 0,
      memoryUsage: memoryUsage || 0,
      focusScore: focusScore || 0,
      isBreakTime: breakDuration > 0
    });

    await activityLog.save();

    // Update device heartbeat
    await Device.findOneAndUpdate(
      { deviceId },
      { lastSyncTime: new Date(), isOnline: true },
      { upsert: true }
    );

    res.json({ message: 'Activity logged', id: activityLog._id });
  } catch (error) {
    console.error('[Activity Submit Error]', error);
    res.status(500).json({ error: error.message });
  }
});

// Batch submit activity logs
router.post('/batch', async (req, res) => {
  try {
    const { userId, deviceId, activities } = req.body;

    const logs = activities.map(activity => ({
      userId,
      deviceId,
      timestamp: new Date(activity.timestamp),
      keyboardEvents: activity.keyboardEvents || 0,
      mouseEvents: activity.mouseEvents || 0,
      activeWindow: activity.activeWindow || '',
      breakDuration: activity.breakDuration || 0,
      cpuUsage: activity.cpuUsage || 0,
      memoryUsage: activity.memoryUsage || 0,
      focusScore: activity.focusScore || 0,
      isBreakTime: (activity.breakDuration || 0) > 0
    }));

    const inserted = await ActivityLog.insertMany(logs);

    // Update device
    await Device.findOneAndUpdate(
      { deviceId },
      { lastSyncTime: new Date(), isOnline: true, offlineSyncQueue: 0 },
      { upsert: true }
    );

    res.json({ message: 'Batch logged', count: inserted.length });
  } catch (error) {
    console.error('[Batch Activity Error]', error);
    res.status(500).json({ error: error.message });
  }
});

// Get device status
router.get('/device-status/:deviceId', async (req, res) => {
  try {
    const device = await Device.findOne({ deviceId: req.params.deviceId });
    
    if (!device) {
      return res.json({ isOnline: false, lastSync: null });
    }

    res.json({
      isOnline: device.isOnline,
      lastSync: device.lastSyncTime,
      agentVersion: device.agentVersion,
      deviceName: device.deviceName
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register device
router.post('/register-device', async (req, res) => {
  try {
    const { userId, deviceId, deviceType, deviceName, agentVersion } = req.body;

    const device = await Device.findOneAndUpdate(
      { deviceId },
      {
        userId,
        deviceId,
        deviceType,
        deviceName,
        agentVersion,
        isOnline: true,
        lastSyncTime: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({ message: 'Device registered', device });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
