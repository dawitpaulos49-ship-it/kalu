import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get all badges
router.get('/', async (req, res) => {
  try {
    const [badges] = await db.query('SELECT * FROM badges ORDER BY badge_type, requirement_value');
    res.json({ badges });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ error: { message: 'Failed to get badges', status: 500 } });
  }
});

// Get user's badges
router.get('/my', authenticate, async (req, res) => {
  try {
    const [badges] = await db.query(
      `SELECT b.*, ub.earned_at
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = ?
       ORDER BY ub.earned_at DESC`,
      [req.user.id]
    );

    res.json({ badges });
  } catch (error) {
    console.error('Get user badges error:', error);
    res.status(500).json({ error: { message: 'Failed to get badges', status: 500 } });
  }
});

// Get leaderboard
router.get('/leaderboard', authenticate, async (req, res) => {
  try {
    const { period = 'all_time', group_id } = req.query;

    let dateFilter = '';
    if (period === 'daily') {
      dateFilter = 'AND rp.completion_date >= date("now")';
    } else if (period === 'weekly') {
      dateFilter = 'AND rp.completion_date >= date("now", "-7 days")';
    } else if (period === 'monthly') {
      dateFilter = 'AND rp.completion_date >= date("now", "-30 days")';
    }

    let query = `
      SELECT u.id, u.first_name, u.last_name, u.avatar_url,
             COUNT(rp.id) as score,
             s.current_streak, s.longest_streak,
             ROW_NUMBER() OVER (ORDER BY COUNT(rp.id) DESC) as rank
      FROM users u
      LEFT JOIN reading_progress rp ON u.id = rp.user_id AND rp.completed = 1 ${dateFilter}
      LEFT JOIN streaks s ON u.id = s.user_id
    `;

    const params = [];

    if (group_id) {
      query += `
        INNER JOIN group_members gm ON u.id = gm.user_id
        WHERE gm.group_id = ? AND gm.is_active = 1
      `;
      params.push(group_id);
    } else {
      query += ' WHERE u.is_active = 1';
    }

    query += ' GROUP BY u.id ORDER BY score DESC LIMIT 100';

    const [leaderboard] = await db.query(query, params);
    
    // Get badge earners leaderboard
    const [badgeEarners] = await db.query(`
      SELECT u.id, u.first_name, u.last_name, u.avatar_url,
             COUNT(ub.id) as badge_count,
             ROW_NUMBER() OVER (ORDER BY COUNT(ub.id) DESC) as rank
      FROM users u
      LEFT JOIN user_badges ub ON u.id = ub.user_id
      WHERE u.is_active = 1
      GROUP BY u.id
      ORDER BY badge_count DESC
      LIMIT 100
    `);
    
    res.json({ 
      leaderboard: leaderboard || [],
      badge_earners: badgeEarners || []
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: { message: 'Failed to get leaderboard', status: 500 } });
  }
});

// Get user's streak
router.get('/streak', authenticate, async (req, res) => {
  try {
    const [streak] = await db.query(
      'SELECT current_streak, longest_streak, last_reading_date FROM streaks WHERE user_id = ?',
      [req.user.id]
    );

    res.json({ streak: streak[0] || { current_streak: 0, longest_streak: 0 } });
  } catch (error) {
    console.error('Get streak error:', error);
    res.status(500).json({ error: { message: 'Failed to get streak', status: 500 } });
  }
});

export default router;
