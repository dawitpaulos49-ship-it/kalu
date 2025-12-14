import express from 'express';
import { authenticate, isAdmin } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Assign mentor to family group (Admin only)
router.post('/:groupId/mentors/:userId', authenticate, isAdmin, async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    
    // Check if group exists and is a family group
    const [groups] = await db.query(
      'SELECT id, group_type FROM groups WHERE id = ? AND group_type = ?',
      [groupId, 'family']
    );
    
    if (groups.length === 0) {
      return res.status(404).json({ error: { message: 'Family group not found', status: 404 } });
    }
    
    // Check if user exists and has mentor role
    const [users] = await db.query(
      "SELECT id, role, gender FROM users WHERE id = ? AND role IN ('mentor', 'admin') AND is_active = TRUE",
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: { message: 'User not found or not eligible to be mentor', status: 404 } });
    }
    
    const mentor = users[0];
    
    // Check current mentor count for this group
    const [mentorCountResult] = await db.query(
      'SELECT COUNT(*) as count FROM group_mentors WHERE group_id = ? AND is_active = TRUE',
      [groupId]
    );
    
    const currentMentorCount = mentorCountResult[0].count;
    
    // Check if group already has 2 mentors
    if (currentMentorCount >= 2) {
      return res.status(400).json({ error: { message: 'Family group already has maximum number of mentors (2)', status: 400 } });
    }
    
    // Check if user is already assigned as mentor to this group
    const [existingMentors] = await db.query(
      'SELECT id FROM group_mentors WHERE group_id = ? AND user_id = ? AND is_active = TRUE',
      [groupId, userId]
    );
    
    if (existingMentors.length > 0) {
      return res.status(400).json({ error: { message: 'User is already assigned as mentor to this family group', status: 400 } });
    }
    
    // Get existing mentors to check gender balance recommendation
    const [existingMentorsWithGender] = await db.query(
      `SELECT u.gender FROM group_mentors gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = ? AND gm.is_active = TRUE`,
      [groupId]
    );
    
    // If there's already one mentor, check if adding this mentor creates a gender-balanced pair
    if (existingMentorsWithGender.length === 1) {
      const existingMentorGender = existingMentorsWithGender[0].gender;
      const newMentorGender = mentor.gender;
      
      // Gender balance is encouraged but NOT strictly enforced
      if (existingMentorGender === newMentorGender) {
        console.log(`Recommendation: Adding a ${newMentorGender} mentor to a family with a ${existingMentorGender} mentor. Gender balance is encouraged.`);
      }
    }
    
    // Assign mentor to group
    await db.query(
      'INSERT INTO group_mentors (group_id, user_id) VALUES (?, ?)',
      [groupId, userId]
    );
    
    // Get updated mentor count
    const [updatedMentorCountResult] = await db.query(
      'SELECT COUNT(*) as count FROM group_mentors WHERE group_id = ? AND is_active = TRUE',
      [groupId]
    );
    
    const updatedMentorCount = updatedMentorCountResult[0].count;
    
    res.status(201).json({ 
      message: 'Mentor assigned successfully',
      mentor: {
        id: userId,
        role: mentor.role,
        gender: mentor.gender
      },
      mentorCount: updatedMentorCount,
      status: updatedMentorCount === 1 ? 'single_mentor' : 'balanced_pair'
    });
  } catch (error) {
    console.error('Assign mentor error:', error);
    res.status(500).json({ error: { message: 'Failed to assign mentor', status: 500 } });
  }
});

// Remove mentor from family group (Admin only)
router.delete('/:groupId/mentors/:userId', authenticate, isAdmin, async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    
    // Check if mentor assignment exists
    const [mentors] = await db.query(
      'SELECT id FROM group_mentors WHERE group_id = ? AND user_id = ? AND is_active = TRUE',
      [groupId, userId]
    );
    
    if (mentors.length === 0) {
      return res.status(404).json({ error: { message: 'Mentor assignment not found', status: 404 } });
    }
    
    // Remove mentor assignment
    await db.query(
      'UPDATE group_mentors SET is_active = FALSE WHERE group_id = ? AND user_id = ?',
      [groupId, userId]
    );
    
    res.json({ message: 'Mentor removed successfully' });
  } catch (error) {
    console.error('Remove mentor error:', error);
    res.status(500).json({ error: { message: 'Failed to remove mentor', status: 500 } });
  }
});

// Get mentors for a family group
router.get('/:groupId/mentors', authenticate, async (req, res) => {
  try {
    const { groupId } = req.params;
    
    // Check if group exists
    const [groups] = await db.query(
      'SELECT id FROM groups WHERE id = ?',
      [groupId]
    );
    
    if (groups.length === 0) {
      return res.status(404).json({ error: { message: 'Group not found', status: 404 } });
    }
    
    // Get mentors for this group
    const [mentors] = await db.query(
      `SELECT u.id, u.first_name, u.last_name, u.role, u.gender, u.avatar_url, gm.assigned_at
       FROM group_mentors gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = ? AND gm.is_active = TRUE
       ORDER BY gm.assigned_at ASC`,
      [groupId]
    );
    
    res.json({ mentors });
  } catch (error) {
    console.error('Get mentors error:', error);
    res.status(500).json({ error: { message: 'Failed to get mentors', status: 500 } });
  }
});

// Get all family groups with their mentor information
router.get('/family-with-mentors', authenticate, async (req, res) => {
  try {
    // Get all family groups with mentor counts
    const [groups] = await db.query(
      `SELECT g.*, u.first_name, u.last_name,
              (SELECT COUNT(*) FROM group_members WHERE group_id = g.id AND is_active = TRUE) as member_count,
              (SELECT COUNT(*) FROM group_mentors WHERE group_id = g.id AND is_active = TRUE) as mentor_count,
              (g.leader_id = ?) as is_leader
       FROM groups g
       JOIN group_members gm ON g.id = gm.group_id
       JOIN users u ON g.leader_id = u.id
       WHERE g.group_type = 'family' AND gm.user_id = ? AND gm.is_active = TRUE
       ORDER BY g.created_at DESC`,
      [req.user.id, req.user.id]
    );
    
    res.json({ groups });
  } catch (error) {
    console.error('Get family groups with mentors error:', error);
    res.status(500).json({ error: { message: 'Failed to get family groups', status: 500 } });
  }
});

export default router;