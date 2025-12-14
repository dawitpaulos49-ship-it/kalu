import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, email, first_name, last_name, role, avatar_url, created_at 
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: { message: 'User not found', status: 404 } });
    }

    // Get user stats
    const [stats] = await db.query(
      `SELECT 
        (SELECT COUNT(*) FROM reading_progress WHERE user_id = ? AND completed = TRUE) as completed_readings,
        (SELECT current_streak FROM streaks WHERE user_id = ?) as current_streak,
        (SELECT longest_streak FROM streaks WHERE user_id = ?) as longest_streak,
        (SELECT COUNT(*) FROM user_badges WHERE user_id = ?) as total_badges
      `,
      [req.user.id, req.user.id, req.user.id, req.user.id]
    );

    res.json({ user: users[0], stats: stats[0] });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: { message: 'Failed to get profile', status: 500 } });
  }
});

// Update user profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { first_name, last_name, avatar_url } = req.body;
    
    await db.query(
      'UPDATE users SET first_name = ?, last_name = ?, avatar_url = ? WHERE id = ?',
      [first_name, last_name, avatar_url, req.user.id]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: { message: 'Failed to update profile', status: 500 } });
  }
});

// Get user's reading history
router.get('/history', authenticate, async (req, res) => {
  try {
    const [history] = await db.query(
      `SELECT rp.*, rpd.book, rpd.chapter_start, rpd.chapter_end, 
              rp.completion_date, rp.reading_duration_minutes
       FROM reading_progress rp
       JOIN reading_plan_days rpd ON rp.plan_day_id = rpd.id
       WHERE rp.user_id = ? AND rp.completed = TRUE
       ORDER BY rp.completion_date DESC
       LIMIT 50`,
      [req.user.id]
    );

    res.json({ history });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ error: { message: 'Failed to get history', status: 500 } });
  }
});

// Update user role (Admin only)
router.put('/role/:userId', authenticate, async (req, res) => {
  try {
    // Check if current user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: { message: 'Only administrators can change user roles', status: 403 } });
    }

    const { userId } = req.params;
    const { role } = req.body;

    // Validate role
    const validRoles = ['admin', 'mentor', 'member'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: { message: 'Invalid role', status: 400 } });
    }

    // Prevent users from changing their own role to member if they are admin
    if (parseInt(userId) === req.user.id && role !== 'admin') {
      return res.status(400).json({ error: { message: 'Administrators cannot demote themselves', status: 400 } });
    }

    // Update user role
    await db.query(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, userId]
    );

    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: { message: 'Failed to update user role', status: 500 } });
  }
});

// Get all users (Admin only)
router.get('/admin/users', authenticate, async (req, res) => {
  try {
    // Check if current user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: { message: 'Only administrators can access this resource', status: 403 } });
    }

    const [users] = await db.query(
      `SELECT id, email, first_name, last_name, role, is_active, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: { message: 'Failed to get users', status: 500 } });
  }
});

export default router;
