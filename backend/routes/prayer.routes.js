import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get prayer requests
router.get('/', authenticate, async (req, res) => {
  try {
    const { group_id } = req.query;

    let query = `
      SELECT pr.*, u.first_name, u.last_name, u.avatar_url,
             (SELECT COUNT(*) FROM prayer_request_prayers WHERE prayer_request_id = pr.id) as prayer_count
      FROM prayer_requests pr
      JOIN users u ON pr.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (group_id) {
      query += ' AND pr.group_id = ?';
      params.push(group_id);
    }

    query += ' ORDER BY pr.is_answered ASC, pr.created_at DESC LIMIT 50';

    const [requests] = await db.query(query, params);
    res.json({ requests });
  } catch (error) {
    console.error('Get prayer requests error:', error);
    res.status(500).json({ error: { message: 'Failed to get prayer requests', status: 500 } });
  }
});

// Create prayer request
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content, group_id, is_anonymous } = req.body;

    const [result] = await db.query(
      'INSERT INTO prayer_requests (user_id, group_id, title, content, is_anonymous) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, group_id || null, title, content, is_anonymous || false]
    );

    res.status(201).json({ message: 'Prayer request created', requestId: result.insertId });
  } catch (error) {
    console.error('Create prayer request error:', error);
    res.status(500).json({ error: { message: 'Failed to create prayer request', status: 500 } });
  }
});

// Pray for a request
router.post('/:id/pray', authenticate, async (req, res) => {
  try {
    await db.query(
      'INSERT INTO prayer_request_prayers (prayer_request_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE prayed_at = NOW()',
      [req.params.id, req.user.id]
    );

    // Update prayer count
    await db.query(
      'UPDATE prayer_requests SET prayer_count = (SELECT COUNT(*) FROM prayer_request_prayers WHERE prayer_request_id = ?) WHERE id = ?',
      [req.params.id, req.params.id]
    );

    res.json({ message: 'Prayed for request' });
  } catch (error) {
    console.error('Pray error:', error);
    res.status(500).json({ error: { message: 'Failed to pray for request', status: 500 } });
  }
});

// Mark prayer request as answered
router.put('/:id/answered', authenticate, async (req, res) => {
  try {
    const [requests] = await db.query(
      'SELECT user_id FROM prayer_requests WHERE id = ?',
      [req.params.id]
    );

    if (requests.length === 0) {
      return res.status(404).json({ error: { message: 'Prayer request not found', status: 404 } });
    }

    if (requests[0].user_id !== req.user.id) {
      return res.status(403).json({ error: { message: 'Only request creator can mark as answered', status: 403 } });
    }

    await db.query(
      'UPDATE prayer_requests SET is_answered = TRUE WHERE id = ?',
      [req.params.id]
    );

    res.json({ message: 'Prayer request marked as answered' });
  } catch (error) {
    console.error('Mark answered error:', error);
    res.status(500).json({ error: { message: 'Failed to update prayer request', status: 500 } });
  }
});

export default router;
