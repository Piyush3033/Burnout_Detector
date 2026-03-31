const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');

// Get alerts for user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const alerts = await Alert.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ alerts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create alert
router.post('/', async (req, res) => {
  try {
    const { userId, type, riskLevel, message, contributingFactors, managerId } = req.body;

    const alert = new Alert({
      userId,
      type,
      riskLevel,
      message,
      contributingFactors: contributingFactors || [],
      managerId,
      createdAt: new Date(),
      acknowledged: false
    });

    await alert.save();
    res.status(201).json({ alert });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Acknowledge alert
router.put('/:alertId/acknowledge', async (req, res) => {
  try {
    const { alertId } = req.params;
    
    const alert = await Alert.findByIdAndUpdate(
      alertId,
      { acknowledged: true, acknowledgedAt: new Date() },
      { new: true }
    );

    res.json({ alert });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get unacknowledged alerts
router.get('/:userId/unacknowledged', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const alerts = await Alert.find({
      userId,
      acknowledged: false
    }).sort({ createdAt: -1 });

    res.json({ alerts, count: alerts.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
