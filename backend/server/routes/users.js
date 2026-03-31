const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Device = require('../models/Device');

// Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-passwordHash');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/:userId', async (req, res) => {
  try {
    const { fullName, department } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { fullName, department, updatedAt: new Date() },
      { new: true }
    ).select('-passwordHash');

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user devices
router.get('/:userId/devices', async (req, res) => {
  try {
    const devices = await Device.find({ userId: req.params.userId });
    res.json({ devices });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register device for user
router.post('/:userId/devices', async (req, res) => {
  try {
    const { deviceId, deviceType, deviceName, agentVersion } = req.body;
    
    const device = await Device.findOneAndUpdate(
      { deviceId },
      {
        userId: req.params.userId,
        deviceId,
        deviceType,
        deviceName,
        agentVersion,
        isOnline: true,
        lastSyncTime: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({ device });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user preferences
router.put('/:userId/preferences', async (req, res) => {
  try {
    const { breakReminder, alertNotification, dataExport } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        preferences: {
          breakReminder,
          alertNotification,
          dataExport
        },
        updatedAt: new Date()
      },
      { new: true }
    ).select('-passwordHash');

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
