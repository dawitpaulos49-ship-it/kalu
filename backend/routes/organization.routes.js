import express from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Get organizations
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [orgs] = await db.query('SELECT * FROM organizations ORDER BY created_at DESC');
    res.json({ organizations: orgs });
  } catch (error) {
    console.error('Get organizations error:', error);
    res.status(500).json({ error: { message: 'Failed to get organizations', status: 500 } });
  }
});

// Create organization
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, description, contact_email } = req.body;

    const [result] = await db.query(
      'INSERT INTO organizations (name, description, contact_email) VALUES (?, ?, ?)',
      [name, description, contact_email]
    );

    res.status(201).json({ message: 'Organization created', organizationId: result.insertId });
  } catch (error) {
    console.error('Create organization error:', error);
    res.status(500).json({ error: { message: 'Failed to create organization', status: 500 } });
  }
});

// Get organization members
router.get('/:id/members', authenticate, async (req, res) => {
  try {
    const [members] = await db.query(
      `SELECT u.id, u.first_name, u.last_name, u.email, om.joined_at, om.external_member_id
       FROM organization_members om
       JOIN users u ON om.user_id = u.id
       WHERE om.organization_id = ?
       ORDER BY om.joined_at DESC`,
      [req.params.id]
    );

    res.json({ members });
  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({ error: { message: 'Failed to get members', status: 500 } });
  }
});

// Sync member with organization
router.post('/:id/sync-member', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { user_id, external_member_id } = req.body;

    await db.query(
      'INSERT INTO organization_members (organization_id, user_id, external_member_id) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE external_member_id = VALUES(external_member_id)',
      [req.params.id, user_id, external_member_id]
    );

    res.json({ message: 'Member synced successfully' });
  } catch (error) {
    console.error('Sync member error:', error);
    res.status(500).json({ error: { message: 'Failed to sync member', status: 500 } });
  }
});

// Get organization events
router.get('/:id/events', authenticate, async (req, res) => {
  try {
    const [events] = await db.query(
      'SELECT * FROM events WHERE organization_id = ? ORDER BY event_date DESC',
      [req.params.id]
    );

    res.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: { message: 'Failed to get events', status: 500 } });
  }
});

// Create event
router.post('/:id/events', authenticate, authorize('admin', 'leader'), async (req, res) => {
  try {
    const { title, description, event_date, location, external_event_id } = req.body;

    const [result] = await db.query(
      'INSERT INTO events (organization_id, title, description, event_date, location, external_event_id) VALUES (?, ?, ?, ?, ?, ?)',
      [req.params.id, title, description, event_date, location, external_event_id]
    );

    res.status(201).json({ message: 'Event created', eventId: result.insertId });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: { message: 'Failed to create event', status: 500 } });
  }
});

export default router;
