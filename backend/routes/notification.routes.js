import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get user notifications
router.get('/', authenticate, async (req, res) => {
  try {
    const [notifications] = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );

    res.json({ notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: { message: 'Failed to get notifications', status: 500 } });
  }
});

// Mark notification as read
router.put('/:id/read', authenticate, async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: { message: 'Failed to update notification', status: 500 } });
  }
});

// Mark all as read
router.put('/read-all', authenticate, async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
      [req.user.id]
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all read error:', error);
    res.status(500).json({ error: { message: 'Failed to update notifications', status: 500 } });
  }
});

// Get notification preferences
router.get('/preferences', authenticate, async (req, res) => {
  try {
    const [prefs] = await db.query(
      'SELECT * FROM notification_preferences WHERE user_id = ?',
      [req.user.id]
    );

    res.json({ preferences: prefs[0] || {} });
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ error: { message: 'Failed to get preferences', status: 500 } });
  }
});

// Update notification preferences
router.put('/preferences', authenticate, async (req, res) => {
  try {
    const { email_notifications, push_notifications, daily_reminder, reminder_time, group_updates, prayer_updates } = req.body;

    await db.query(
      `UPDATE notification_preferences 
       SET email_notifications = ?, push_notifications = ?, daily_reminder = ?, 
           reminder_time = ?, group_updates = ?, prayer_updates = ?
       WHERE user_id = ?`,
      [email_notifications, push_notifications, daily_reminder, reminder_time, group_updates, prayer_updates, req.user.id]
    );

    res.json({ message: 'Preferences updated' });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: { message: 'Failed to update preferences', status: 500 } });
  }
});

// Subscribe to push notifications
router.post('/subscribe', authenticate, async (req, res) => {
  try {
    const { endpoint, p256dh, auth } = req.body;

    await db.query(
      'INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE endpoint = VALUES(endpoint)',
      [req.user.id, endpoint, p256dh, auth]
    );

    res.json({ message: 'Subscribed to push notifications' });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ error: { message: 'Failed to subscribe', status: 500 } });
  }
});

export default router;
