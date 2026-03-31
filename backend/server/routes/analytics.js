const express = require('express');
const router = express.Router();
const DailyAggregation = require('../models/DailyAggregation');
const WeeklyAggregation = require('../models/WeeklyAggregation');
const MonthlyAggregation = require('../models/MonthlyAggregation');
const BurnoutScore = require('../models/BurnoutScore');

// Get daily analytics for specific date
router.get('/:userId/daily/:date', async (req, res) => {
  try {
    const { userId, date } = req.params;
    
    const dailyData = await DailyAggregation.findOne({
      userId,
      date: new Date(date)
    });

    if (!dailyData) {
      return res.json({
        date,
        avgBurnoutScore: 0,
        totalWorkHours: 0,
        alerts: []
      });
    }

    res.json(dailyData);
  } catch (error) {
    console.error('[Daily Analytics Error]', error);
    res.status(500).json({ error: error.message });
  }
});

// Get weekly analytics
router.get('/:userId/weekly/:weekStart', async (req, res) => {
  try {
    const { userId, weekStart } = req.params;
    
    const weeklyData = await WeeklyAggregation.findOne({
      userId,
      weekStart: new Date(weekStart)
    });

    if (!weeklyData) {
      return res.json({
        weekStart,
        avgBurnoutScore: 0,
        trend: { direction: 'stable', velocity: 0 }
      });
    }

    res.json(weeklyData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get monthly analytics
router.get('/:userId/monthly/:month', async (req, res) => {
  try {
    const { userId, month } = req.params;
    
    const monthlyData = await MonthlyAggregation.findOne({
      userId,
      month
    });

    if (!monthlyData) {
      return res.json({
        month,
        avgBurnoutScore: 0,
        forecast30Day: { predictedScores: [] }
      });
    }

    res.json(monthlyData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get trends for last 90 days
router.get('/:userId/trends', async (req, res) => {
  try {
    const { userId } = req.params;
    const days = parseInt(req.query.days) || 30;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const scores = await BurnoutScore.find({
      userId,
      timestamp: { $gte: startDate }
    }).sort({ timestamp: 1 });

    if (scores.length === 0) {
      return res.json({
        trends: [],
        avgScore: 0,
        direction: 'stable'
      });
    }

    const trend = {
      scores: scores.map(s => ({ date: s.timestamp, score: s.overallScore })),
      avgScore: scores.reduce((sum, s) => sum + s.overallScore, 0) / scores.length,
      maxScore: Math.max(...scores.map(s => s.overallScore)),
      minScore: Math.min(...scores.map(s => s.overallScore))
    };

    res.json(trend);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get latest burnout score
router.get('/:userId/latest-score', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const latestScore = await BurnoutScore.findOne({ userId })
      .sort({ timestamp: -1 })
      .limit(1);

    if (!latestScore) {
      return res.json({
        score: 0,
        riskLevel: 'low',
        timestamp: new Date()
      });
    }

    res.json(latestScore);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
