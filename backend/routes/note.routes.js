import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Create note or highlight
router.post('/', authenticate, async (req, res) => {
  try {
    const { book, chapter, verse_start, verse_end, note_type, content, highlight_color, is_private } = req.body;

    const [result] = await db.query(
      `INSERT INTO notes (user_id, book, chapter, verse_start, verse_end, note_type, content, highlight_color, is_private) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, book, chapter, verse_start, verse_end, note_type, content, highlight_color, is_private]
    );

    res.status(201).json({ message: 'Note created', noteId: result.insertId });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ error: { message: 'Failed to create note', status: 500 } });
  }
});

// Get user's notes
router.get('/', authenticate, async (req, res) => {
  try {
    const { book, note_type } = req.query;
    
    let query = 'SELECT * FROM notes WHERE user_id = ?';
    const params = [req.user.id];

    if (book) {
      query += ' AND book = ?';
      params.push(book);
    }

    if (note_type) {
      query += ' AND note_type = ?';
      params.push(note_type);
    }

    query += ' ORDER BY created_at DESC';

    const [notes] = await db.query(query, params);
    res.json({ notes });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: { message: 'Failed to get notes', status: 500 } });
  }
});

// Update note
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { content, highlight_color, is_private } = req.body;

    await db.query(
      'UPDATE notes SET content = ?, highlight_color = ?, is_private = ? WHERE id = ? AND user_id = ?',
      [content, highlight_color, is_private, req.params.id, req.user.id]
    );

    res.json({ message: 'Note updated' });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ error: { message: 'Failed to update note', status: 500 } });
  }
});

// Delete note
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await db.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Note deleted' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ error: { message: 'Failed to delete note', status: 500 } });
  }
});

export default router;
