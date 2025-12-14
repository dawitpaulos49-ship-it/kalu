import express from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get dashboard stats for leaders
router.get('/dashboard', authenticate, authorize('leader', 'admin'), async (req, res) => {
  try {
    const { group_id, period = '30' } = req.query;

    const days = parseInt(period);
    const params = group_id ? [group_id] : [];

    // Total members
    let memberQuery = 'SELECT COUNT(DISTINCT id) as total FROM users WHERE is_active = TRUE';
    if (group_id) {
      memberQuery = `SELECT COUNT(DISTINCT user_id) as total FROM group_members WHERE group_id = ? AND is_active = TRUE`;
    }
    const [memberCount] = await db.query(memberQuery, params);

    // Active readers (read in last 7 days)
    let activeQuery = `
      SELECT COUNT(DISTINCT rp.user_id) as active_readers
      FROM reading_progress rp
      WHERE rp.completed = TRUE 
      AND rp.completion_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)
    `;
    if (group_id) {
      activeQuery += ` AND rp.user_id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)`;
    }
    const [activeReaders] = await db.query(activeQuery, params);

    // Reading completion trend
    let trendQuery = `
      SELECT DATE(completion_date) as date, COUNT(*) as readings
      FROM reading_progress
      WHERE completed = TRUE 
      AND completion_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
    `;
    const trendParams = [...params];
    if (group_id) {
      trendQuery += ` AND user_id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)`;
      trendParams.push(days);
    } else {
      trendParams.push(days);
    }
    trendQuery += ' GROUP BY DATE(completion_date) ORDER BY date';
    const [trend] = await db.query(trendQuery, trendParams);

    // Top readers
    let topQuery = `
      SELECT u.id, u.first_name, u.last_name, u.avatar_url,
             COUNT(rp.id) as total_readings,
             s.current_streak
      FROM users u
      LEFT JOIN reading_progress rp ON u.id = rp.user_id AND rp.completed = TRUE 
      AND rp.completion_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
      LEFT JOIN streaks s ON u.id = s.user_id
    `;
    const topParams = [days];
    if (group_id) {
      topQuery += ` WHERE u.id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)`;
      topParams.push(group_id);
    }
    topQuery += ' GROUP BY u.id ORDER BY total_readings DESC LIMIT 10';
    const [topReaders] = await db.query(topQuery, topParams);

    // Plan completion stats
    let planQuery = `
      SELECT rp.name, rp.plan_type,
             COUNT(DISTINCT urp.user_id) as enrolled,
             AVG((SELECT COUNT(*) FROM reading_progress WHERE user_plan_id = urp.id AND completed = TRUE) / rp.duration_days * 100) as avg_completion
      FROM reading_plans rp
      LEFT JOIN user_reading_plans urp ON rp.id = urp.plan_id AND urp.is_active = TRUE
    `;
    if (group_id) {
      planQuery += ` WHERE urp.user_id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)`;
    }
    planQuery += ' GROUP BY rp.id ORDER BY enrolled DESC LIMIT 5';
    const [planStats] = await db.query(planQuery, params);

    res.json({
      stats: {
        total_members: memberCount[0].total,
        active_readers: activeReaders[0].active_readers,
        engagement_rate: memberCount[0].total > 0 
          ? (activeReaders[0].active_readers / memberCount[0].total * 100).toFixed(1) 
          : 0
      },
      trend,
      topReaders,
      planStats
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: { message: 'Failed to get dashboard data', status: 500 } });
  }
});

// Export engagement report
router.get('/export', authenticate, authorize('leader', 'admin'), async (req, res) => {
  try {
    const { group_id, start_date, end_date } = req.query;

    let query = `
      SELECT u.id, u.first_name, u.last_name, u.email,
             COUNT(DISTINCT rp.id) as total_readings,
             COUNT(DISTINCT DATE(rp.completion_date)) as active_days,
             s.current_streak, s.longest_streak,
             (SELECT COUNT(*) FROM notes WHERE user_id = u.id) as total_notes,
             (SELECT COUNT(*) FROM prayer_request_prayers WHERE user_id = u.id) as prayers_given
      FROM users u
      LEFT JOIN reading_progress rp ON u.id = rp.user_id AND rp.completed = TRUE
    `;

    const params = [];

    if (start_date && end_date) {
      query += ' AND rp.completion_date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    query += ' LEFT JOIN streaks s ON u.id = s.user_id';

    if (group_id) {
      query += ' WHERE u.id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)';
      params.push(group_id);
    }

    query += ' GROUP BY u.id ORDER BY total_readings DESC';

    const [report] = await db.query(query, params);

    res.json({ report });
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({ error: { message: 'Failed to export report', status: 500 } });
  }
});

// Get engagement insights
router.get('/insights', authenticate, authorize('leader', 'admin'), async (req, res) => {
  try {
    const { group_id } = req.query;
    const params = group_id ? [group_id] : [];

    // Peak reading times
    let timeQuery = `
      SELECT HOUR(completion_date) as hour, COUNT(*) as readings
      FROM reading_progress
      WHERE completed = TRUE AND completion_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `;
    if (group_id) {
      timeQuery += ` AND user_id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)`;
    }
    timeQuery += ' GROUP BY HOUR(completion_date) ORDER BY readings DESC LIMIT 5';
    const [peakTimes] = await db.query(timeQuery, params);

    // Most popular books
    let bookQuery = `
      SELECT rpd.book, COUNT(*) as readings
      FROM reading_progress rp
      JOIN reading_plan_days rpd ON rp.plan_day_id = rpd.id
      WHERE rp.completed = TRUE AND rp.completion_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `;
    if (group_id) {
      bookQuery += ` AND rp.user_id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)`;
    }
    bookQuery += ' GROUP BY rpd.book ORDER BY readings DESC LIMIT 10';
    const [popularBooks] = await db.query(bookQuery, params);

    // Retention rate (users who read in last 7 days vs 30 days)
    let retentionQuery = `
      SELECT 
        COUNT(DISTINCT CASE WHEN rp.completion_date >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN rp.user_id END) as week_users,
        COUNT(DISTINCT CASE WHEN rp.completion_date >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN rp.user_id END) as month_users
      FROM reading_progress rp
      WHERE rp.completed = TRUE
    `;
    if (group_id) {
      retentionQuery += ` AND rp.user_id IN (SELECT user_id FROM group_members WHERE group_id = ? AND is_active = TRUE)`;
    }
    const [retention] = await db.query(retentionQuery, params);

    const retentionRate = retention[0].month_users > 0 
      ? (retention[0].week_users / retention[0].month_users * 100).toFixed(1)
      : 0;

    res.json({
      peakTimes,
      popularBooks,
      retentionRate,
      weeklyActiveUsers: retention[0].week_users,
      monthlyActiveUsers: retention[0].month_users
    });
  } catch (error) {
    console.error('Get insights error:', error);
    res.status(500).json({ error: { message: 'Failed to get insights', status: 500 } });
  }
});

export default router;
