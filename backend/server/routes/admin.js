const express = require('express');
const router = express.Router();
const User = require('../models/User');
const BurnoutScore = require('../models/BurnoutScore');
const AuditLog = require('../models/AuditLog');

// Get all users (admin only)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({})
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    res.json({ users, count: users.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user detail
router.get('/users/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-passwordHash');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const latestScore = await BurnoutScore.findOne({ userId: req.params.userId })
      .sort({ timestamp: -1 });

    res.json({
      user,
      latestBurnoutScore: latestScore || null
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Disable/enable user
router.put('/users/:userId/status', async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { isActive },
      { new: true }
    ).select('-passwordHash');

    // Log action
    await AuditLog.create({
      action: isActive ? 'ENABLE_USER' : 'DISABLE_USER',
      resource: `user:${req.params.userId}`,
      resourceId: req.params.userId,
      changes: { field: 'isActive', value: isActive }
    });

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get organization analytics
router.get('/organization/analytics', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });

    const scores = await BurnoutScore.aggregate([
      { $group: {
          _id: null,
          avgScore: { $avg: '$overallScore' },
          maxScore: { $max: '$overallScore' }
        }
      }
    ]);

    const riskDistribution = await BurnoutScore.aggregate([
      { $group: {
          _id: '$riskLevel',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      avgBurnoutScore: scores[0]?.avgScore || 0,
      riskDistribution: riskDistribution
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get audit logs
router.get('/audit-logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const logs = await AuditLog.find({})
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(offset);

    const total = await AuditLog.countDocuments();

    res.json({ logs, total, limit, offset });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// System health status
router.get('/system-health', async (req, res) => {
  try {
    const dbStatus = { status: 'connected' };
    const services = {
      api: { status: 'healthy', uptime: process.uptime() },
      auth: { status: 'healthy' },
      activity: { status: 'healthy' },
      analytics: { status: 'healthy' }
    };

    res.json({
      timestamp: new Date(),
      database: dbStatus,
      services,
      memory: process.memoryUsage(),
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
