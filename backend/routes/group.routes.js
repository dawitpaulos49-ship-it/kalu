import express from 'express';
import { authenticate, isAdmin } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';
import { checkGroupCapacity } from '../helpers/notification.helper.js';

const router = express.Router();

// Create a group
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, description, group_type, section, stream, meeting_location, max_members } = req.body;

    // Only admins can create family groups
    if (group_type === 'family' && req.user.role !== 'admin') {
      return res.status(403).json({ error: { message: 'Only administrators can create family groups', status: 403 } });
    }

    // Validate required fields for family groups
    if (group_type === 'family') {
      if (!name || !section || !stream) {
        return res.status(400).json({ error: { message: 'Family name, section, and stream are required for family groups', status: 400 } });
      }
    }

    const [result] = await db.query(
      'INSERT INTO groups (name, description, group_type, leader_id, section, stream, meeting_location, max_members) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, description, group_type, req.user.id, section, stream, meeting_location || 'Mulu Wongel Church', max_members || 10]
    );

    // Add leader as member
    await db.query(
      'INSERT INTO group_members (group_id, user_id) VALUES (?, ?)',
      [result.insertId, req.user.id]
    );

    res.status(201).json({ message: 'Group created', groupId: result.insertId });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({ error: { message: 'Failed to create group', status: 500 } });
  }
});

// Get user's groups
router.get('/my', authenticate, async (req, res) => {
  try {
    const [groups] = await db.query(
      `SELECT g.*, u.first_name, u.last_name,
              (SELECT COUNT(*) FROM group_members WHERE group_id = g.id AND is_active = TRUE) as member_count,
              (g.leader_id = ?) as is_leader
       FROM groups g
       JOIN group_members gm ON g.id = gm.group_id
       JOIN users u ON g.leader_id = u.id
       WHERE gm.user_id = ? AND gm.is_active = TRUE
       ORDER BY g.created_at DESC`,
      [req.user.id, req.user.id]
    );

    res.json({ groups });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({ error: { message: 'Failed to get groups', status: 500 } });
  }
});

// Get group details
router.get('/:id', authenticate, async (req, res) => {
  try {
    const [groups] = await db.query(
      `SELECT g.*, u.first_name as leader_first_name, u.last_name as leader_last_name,
              (SELECT COUNT(*) FROM group_members WHERE group_id = g.id AND is_active = TRUE) as member_count
       FROM groups g
       JOIN users u ON g.leader_id = u.id
       WHERE g.id = ?`,
      [req.params.id]
    );

    if (groups.length === 0) {
      return res.status(404).json({ error: { message: 'Group not found', status: 404 } });
    }

    // Get members with privacy logic
    // Phone numbers are visible to admins and mentors, and to the user themselves
    // For other members, phone numbers are only visible if phone_visible = 1
    const [members] = await db.query(
      `SELECT u.id, u.first_name, u.last_name, u.avatar_url, 
              CASE 
                WHEN u.id = ? THEN u.phone_number
                WHEN ? IN ('admin', 'mentor') THEN u.phone_number
                WHEN u.phone_visible = 1 THEN u.phone_number
                ELSE NULL
              END as phone_number,
              gm.joined_at,
              (SELECT COUNT(*) FROM reading_progress WHERE user_id = u.id AND completed = 1 AND completion_date >= datetime('now', '-7 days')) as weekly_readings
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = ? AND gm.is_active = TRUE`,
      [req.user.id, req.user.role, req.params.id]
    );

    // Get mentors for family groups
    // Mentors' phone numbers are always visible to family members
    let mentors = [];
    if (groups[0].group_type === 'family') {
      const [mentorResults] = await db.query(
        `SELECT u.id, u.first_name, u.last_name, u.role, u.phone_number, u.gender, gm.assigned_at
         FROM group_mentors gm
         JOIN users u ON gm.user_id = u.id
         WHERE gm.group_id = ? AND gm.is_active = TRUE
         ORDER BY gm.assigned_at ASC`,
        [req.params.id]
      );
      mentors = mentorResults;
    }

    res.json({ group: groups[0], members, mentors });
  } catch (error) {
    console.error('Get group details error:', error);
    res.status(500).json({ error: { message: 'Failed to get group details', status: 500 } });
  }
});

// Add member to group
router.post('/:id/members', authenticate, async (req, res) => {
  try {
    const { user_email } = req.body;

    // Check if requester is leader
    const [groups] = await db.query(
      'SELECT leader_id, max_members FROM groups WHERE id = ?',
      [req.params.id]
    );

    if (groups.length === 0) {
      return res.status(404).json({ error: { message: 'Group not found', status: 404 } });
    }

    if (groups[0].leader_id !== req.user.id) {
      return res.status(403).json({ error: { message: 'Only group leader can add members', status: 403 } });
    }

    // Check current member count
    const [memberCountResult] = await db.query(
      'SELECT COUNT(*) as count FROM group_members WHERE group_id = ? AND is_active = TRUE',
      [req.params.id]
    );

    const currentMemberCount = memberCountResult[0].count;
    const maxMembers = groups[0].max_members || 10;

    // Check if group is full
    if (currentMemberCount >= maxMembers) {
      return res.status(400).json({ 
        error: { 
          message: `Cannot add member: Group is full (${currentMemberCount}/${maxMembers})`, 
          status: 400,
          code: 'GROUP_FULL'
        } 
      });
    }

    // Find user by email
    const [users] = await db.query('SELECT id FROM users WHERE email = ?', [user_email]);
    if (users.length === 0) {
      return res.status(404).json({ error: { message: 'User not found', status: 404 } });
    }

    // Check if user is already a member
    const [existingMembers] = await db.query(
      'SELECT id FROM group_members WHERE group_id = ? AND user_id = ? AND is_active = TRUE',
      [req.params.id, users[0].id]
    );

    if (existingMembers.length > 0) {
      return res.status(400).json({ error: { message: 'User is already a member of this group', status: 400 } });
    }

    // Add member
    await db.query(
      'INSERT INTO group_members (group_id, user_id) VALUES (?, ?)',
      [req.params.id, users[0].id]
    );

    // Check if group is nearing capacity
    const newMemberCount = currentMemberCount + 1;
    await checkGroupCapacity(req.params.id, newMemberCount, maxMembers);

    res.json({ 
      message: 'Member added successfully',
      memberCount: newMemberCount,
      maxMembers: maxMembers
    });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ error: { message: 'Failed to add member', status: 500 } });
  }
});

// Get group progress
router.get('/:id/progress', authenticate, async (req, res) => {
  try {
    const [progress] = await db.query(
      `SELECT u.id, u.first_name, u.last_name, u.avatar_url,
              COUNT(DISTINCT rp.id) as total_readings,
              COUNT(DISTINCT CASE WHEN rp.completion_date >= datetime('now', '-7 days') THEN rp.id END) as weekly_readings,
              s.current_streak, s.longest_streak
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       LEFT JOIN reading_progress rp ON u.id = rp.user_id AND rp.completed = TRUE
       LEFT JOIN streaks s ON u.id = s.user_id
       WHERE gm.group_id = ? AND gm.is_active = TRUE
       GROUP BY u.id
       ORDER BY weekly_readings DESC, total_readings DESC`,
      [req.params.id]
    );

    res.json({ progress });
  } catch (error) {
    console.error('Get group progress error:', error);
    res.status(500).json({ error: { message: 'Failed to get group progress', status: 500 } });
  }
});

export default router;
