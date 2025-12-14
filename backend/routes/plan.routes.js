import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get all public reading plans
router.get('/', async (req, res) => {
  try {
    const [plans] = await db.query(
      `SELECT rp.*, 
              COUNT(DISTINCT urp.user_id) as enrolled_users,
              u.first_name, u.last_name
       FROM reading_plans rp
       LEFT JOIN user_reading_plans urp ON rp.id = urp.plan_id
       LEFT JOIN users u ON rp.created_by = u.id
       WHERE rp.is_public = TRUE
       GROUP BY rp.id
       ORDER BY enrolled_users DESC, rp.created_at DESC`
    );

    res.json({ plans });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({ error: { message: 'Failed to get plans', status: 500 } });
  }
});

// Get plan details with schedule
router.get('/:id', async (req, res) => {
  try {
    const [plans] = await db.query(
      `SELECT * FROM reading_plans WHERE id = ?`,
      [req.params.id]
    );

    if (plans.length === 0) {
      return res.status(404).json({ error: { message: 'Plan not found', status: 404 } });
    }

    const [days] = await db.query(
      `SELECT * FROM reading_plan_days WHERE plan_id = ? ORDER BY day_number`,
      [req.params.id]
    );

    res.json({ plan: plans[0], days });
  } catch (error) {
    console.error('Get plan details error:', error);
    res.status(500).json({ error: { message: 'Failed to get plan details', status: 500 } });
  }
});

// Enroll in a reading plan
router.post('/:id/enroll', authenticate, async (req, res) => {
  try {
    const { start_date } = req.body;
    const planId = req.params.id;

    // Check if already enrolled
    const [existing] = await db.query(
      'SELECT id FROM user_reading_plans WHERE user_id = ? AND plan_id = ? AND is_active = TRUE',
      [req.user.id, planId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: { message: 'Already enrolled in this plan', status: 400 } });
    }

    // Get plan duration
    const [plans] = await db.query('SELECT duration_days FROM reading_plans WHERE id = ?', [planId]);
    if (plans.length === 0) {
      return res.status(404).json({ error: { message: 'Plan not found', status: 404 } });
    }

    const endDate = new Date(start_date);
    endDate.setDate(endDate.getDate() + plans[0].duration_days);
    
    // Format dates as strings for SQLite
    const formattedStartDate = new Date(start_date).toISOString().split('T')[0];
    const formattedEndDate = endDate.toISOString().split('T')[0];

    // Enroll user
    const [result] = await db.query(
      'INSERT INTO user_reading_plans (user_id, plan_id, start_date, end_date) VALUES (?, ?, ?, ?)',
      [req.user.id, planId, formattedStartDate, formattedEndDate]
    );

    // Create progress records for all days
    const [days] = await db.query('SELECT id FROM reading_plan_days WHERE plan_id = ?', [planId]);
    
    const progressValues = days.map(day => [req.user.id, result.insertId, day.id]);
    if (progressValues.length > 0) {
      // Insert each progress record individually for SQLite compatibility
      for (const values of progressValues) {
        await db.query(
          'INSERT INTO reading_progress (user_id, user_plan_id, plan_day_id) VALUES (?, ?, ?)',
          values
        );
      }
    }

    res.status(201).json({ 
      message: 'Enrolled successfully', 
      userPlanId: result.insertId 
    });
  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ error: { message: 'Failed to enroll', status: 500 } });
  }
});

// Get user's enrolled plans
router.get('/my/enrolled', authenticate, async (req, res) => {
  try {
    const [plans] = await db.query(
      `SELECT urp.*, rp.name, rp.description, rp.plan_type, rp.duration_days,
              (SELECT COUNT(*) FROM reading_progress WHERE user_plan_id = urp.id AND completed = TRUE) as completed_days
       FROM user_reading_plans urp
       JOIN reading_plans rp ON urp.plan_id = rp.id
       WHERE urp.user_id = ?
       ORDER BY urp.is_active DESC, urp.created_at DESC`,
      [req.user.id]
    );

    res.json({ plans });
  } catch (error) {
    console.error('Get enrolled plans error:', error);
    res.status(500).json({ error: { message: 'Failed to get enrolled plans', status: 500 } });
  }
});

// Create custom reading plan
router.post('/custom', authenticate, async (req, res) => {
  try {
    const { name, description, plan_type, days } = req.body;

    const [result] = await db.query(
      'INSERT INTO reading_plans (name, description, plan_type, duration_days, created_by, is_public) VALUES (?, ?, ?, ?, ?, FALSE)',
      [name, description, plan_type, days.length, req.user.id]
    );

    const planId = result.insertId;

    // Insert plan days
    const dayValues = days.map((day, index) => [
      planId,
      index + 1,
      day.book,
      day.chapter_start,
      day.chapter_end,
      day.verse_start || null,
      day.verse_end || null,
      day.notes || null
    ]);

    // Insert plan days
    for (const day of dayValues) {
      await db.query(
        'INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, verse_start, verse_end, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        day
      );
    };

    res.status(201).json({ message: 'Custom plan created', planId });
  } catch (error) {
    console.error('Create custom plan error:', error);
    res.status(500).json({ error: { message: 'Failed to create plan', status: 500 } });
  }
});

export default router;
