import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get discussion topics
router.get('/', authenticate, async (req, res) => {
  try {
    const { group_id } = req.query;

    let query = `
      SELECT dt.*, u.first_name, u.last_name, u.avatar_url,
             (SELECT COUNT(*) FROM discussion_comments WHERE topic_id = dt.id) as comment_count
      FROM discussion_topics dt
      JOIN users u ON dt.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (group_id) {
      query += ' AND dt.group_id = ?';
      params.push(group_id);
    }

    query += ' ORDER BY dt.is_pinned DESC, dt.created_at DESC LIMIT 50';

    const [topics] = await db.query(query, params);
    res.json({ topics });
  } catch (error) {
    console.error('Get topics error:', error);
    res.status(500).json({ error: { message: 'Failed to get topics', status: 500 } });
  }
});

// Create discussion topic
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content, group_id, topic_type } = req.body;

    const [result] = await db.query(
      'INSERT INTO discussion_topics (title, content, created_by, group_id, topic_type) VALUES (?, ?, ?, ?, ?)',
      [title, content, req.user.id, group_id || null, topic_type || 'general']
    );

    res.status(201).json({ message: 'Topic created', topicId: result.insertId });
  } catch (error) {
    console.error('Create topic error:', error);
    res.status(500).json({ error: { message: 'Failed to create topic', status: 500 } });
  }
});

// Get topic with comments
router.get('/:id', authenticate, async (req, res) => {
  try {
    const [topics] = await db.query(
      `SELECT dt.*, u.first_name, u.last_name, u.avatar_url
       FROM discussion_topics dt
       JOIN users u ON dt.created_by = u.id
       WHERE dt.id = ?`,
      [req.params.id]
    );

    if (topics.length === 0) {
      return res.status(404).json({ error: { message: 'Topic not found', status: 404 } });
    }

    const [comments] = await db.query(
      `SELECT dc.*, u.first_name, u.last_name, u.avatar_url
       FROM discussion_comments dc
       JOIN users u ON dc.user_id = u.id
       WHERE dc.topic_id = ?
       ORDER BY dc.created_at ASC`,
      [req.params.id]
    );

    res.json({ topic: topics[0], comments });
  } catch (error) {
    console.error('Get topic details error:', error);
    res.status(500).json({ error: { message: 'Failed to get topic', status: 500 } });
  }
});

// Add comment to topic
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const { content, parent_comment_id } = req.body;

    const [result] = await db.query(
      'INSERT INTO discussion_comments (topic_id, user_id, content, parent_comment_id) VALUES (?, ?, ?, ?)',
      [req.params.id, req.user.id, content, parent_comment_id || null]
    );

    res.status(201).json({ message: 'Comment added', commentId: result.insertId });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: { message: 'Failed to add comment', status: 500 } });
  }
});

export default router;
