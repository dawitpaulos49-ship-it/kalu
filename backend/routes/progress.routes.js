import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get today's reading for a user plan
router.get('/today/:userPlanId', authenticate, async (req, res) => {
  try {
    const [userPlan] = await db.query(
      'SELECT * FROM user_reading_plans WHERE id = ? AND user_id = ?',
      [req.params.userPlanId, req.user.id]
    );

    if (userPlan.length === 0) {
      return res.status(404).json({ error: { message: 'Plan not found', status: 404 } });
    }

    const currentDay = userPlan[0].current_day;

    const [reading] = await db.query(
      `SELECT rpd.*, rp.completed, rp.id as progress_id
       FROM reading_plan_days rpd
       LEFT JOIN reading_progress rp ON rpd.id = rp.plan_day_id AND rp.user_id = ?
       WHERE rpd.plan_id = (SELECT plan_id FROM user_reading_plans WHERE id = ?)
       AND rpd.day_number = ?`,
      [req.user.id, req.params.userPlanId, currentDay]
    );

    res.json({ reading: reading[0] || null });
  } catch (error) {
    console.error('Get today reading error:', error);
    res.status(500).json({ error: { message: 'Failed to get today\'s reading', status: 500 } });
  }
});

// Mark reading as complete
router.post('/complete/:progressId', authenticate, async (req, res) => {
  try {
    const { reading_duration_minutes } = req.body;

    const [progress] = await db.query(
      'SELECT * FROM reading_progress WHERE id = ? AND user_id = ?',
      [req.params.progressId, req.user.id]
    );

    if (progress.length === 0) {
      return res.status(404).json({ error: { message: 'Progress not found', status: 404 } });
    }

    await db.query(
      'UPDATE reading_progress SET completed = TRUE, completion_date = NOW(), reading_duration_minutes = ? WHERE id = ?',
      [reading_duration_minutes || 0, req.params.progressId]
    );

    // Update user plan current day
    await db.query(
      'UPDATE user_reading_plans SET current_day = current_day + 1 WHERE id = ?',
      [progress[0].user_plan_id]
    );

    // Update streak
    await updateStreak(req.user.id);

    // Check for badges
    await checkAndAwardBadges(req.user.id);

    res.json({ message: 'Reading marked as complete' });
  } catch (error) {
    console.error('Complete reading error:', error);
    res.status(500).json({ error: { message: 'Failed to complete reading', status: 500 } });
  }
});

// Get progress for a user plan
router.get('/plan/:userPlanId', authenticate, async (req, res) => {
  try {
    const [progress] = await db.query(
      `SELECT rpd.day_number, rpd.book, rpd.chapter_start, rpd.chapter_end,
              rp.completed, rp.completion_date, rp.reading_duration_minutes
       FROM reading_progress rp
       JOIN reading_plan_days rpd ON rp.plan_day_id = rpd.id
       WHERE rp.user_plan_id = ? AND rp.user_id = ?
       ORDER BY rpd.day_number`,
      [req.params.userPlanId, req.user.id]
    );

    const totalDays = progress.length;
    const completedDays = progress.filter(p => p.completed).length;
    const percentage = totalDays > 0 ? (completedDays / totalDays * 100).toFixed(1) : 0;

    res.json({ progress, stats: { totalDays, completedDays, percentage } });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: { message: 'Failed to get progress', status: 500 } });
  }
});

// Helper function to update streak
async function updateStreak(userId) {
  const [streak] = await db.query('SELECT * FROM streaks WHERE user_id = ?', [userId]);
  
  if (streak.length === 0) {
    await db.query('INSERT INTO streaks (user_id, current_streak, longest_streak, last_reading_date) VALUES (?, 1, 1, CURDATE())', [userId]);
    return;
  }

  const lastReadingDate = streak[0].last_reading_date;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let newStreak = 1;
  
  if (lastReadingDate) {
    const lastDate = new Date(lastReadingDate);
    const daysDiff = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) {
      return; // Already read today
    } else if (daysDiff === 1) {
      newStreak = streak[0].current_streak + 1;
    }
  }

  const longestStreak = Math.max(newStreak, streak[0].longest_streak);

  await db.query(
    'UPDATE streaks SET current_streak = ?, longest_streak = ?, last_reading_date = CURDATE() WHERE user_id = ?',
    [newStreak, longestStreak, userId]
  );
}

// Helper function to check and award badges
async function checkAndAwardBadges(userId) {
  const [stats] = await db.query(
    `SELECT 
      (SELECT COUNT(*) FROM reading_progress WHERE user_id = ? AND completed = TRUE) as total_readings,
      (SELECT current_streak FROM streaks WHERE user_id = ?) as current_streak,
      (SELECT COUNT(*) FROM notes WHERE user_id = ?) as total_notes,
      (SELECT COUNT(*) FROM prayer_request_prayers WHERE user_id = ?) as total_prayers,
      (SELECT COUNT(*) FROM discussion_comments WHERE user_id = ?) + 
        (SELECT COUNT(*) FROM discussion_topics WHERE created_by = ?) as total_community
    `,
    [userId, userId, userId, userId, userId, userId]
  );

  const badgeConditions = [
    { badge_id: 1, condition: stats[0].total_readings >= 1 },
    { badge_id: 2, condition: stats[0].current_streak >= 7 },
    { badge_id: 3, condition: stats[0].current_streak >= 30 },
    { badge_id: 4, condition: stats[0].current_streak >= 100 },
    { badge_id: 7, condition: stats[0].total_notes >= 50 },
    { badge_id: 8, condition: stats[0].total_prayers >= 100 },
    { badge_id: 9, condition: stats[0].total_community >= 25 }
  ];

  for (const { badge_id, condition } of badgeConditions) {
    if (condition) {
      await db.query(
        'INSERT IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)',
        [userId, badge_id]
      );
    }
  }
}

export default router;
