import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import db from '../config/database-sqlite.js';

const router = express.Router();

// Register new user
router.post('/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('first_name').trim().notEmpty(),
    body('last_name').trim().notEmpty(),
    body('phone_number').optional({ nullable: true }).trim(),
    body('gender').optional({ nullable: true }).isIn(['male', 'female']),
    body('fellowship').optional({ nullable: true }).isIn(['HU Main Campus', 'HU Agri Campus', 'HU Refferal Campus', 'HU Daye Campus', 'HU Yirgalem Campus']),
    body('local_church').optional({ nullable: true }).trim()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password, first_name, last_name, phone_number, phone_visible = 1, gender, fellowship, local_church } = req.body;

      // Check if user exists
      const [existingUsers] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existingUsers.length > 0) {
        return res.status(400).json({ error: { message: 'Email already registered', status: 400 } });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const [result] = await db.query(
        'INSERT INTO users (email, password, first_name, last_name, phone_number, phone_visible, gender, fellowship, local_church) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [email, hashedPassword, first_name, last_name, phone_number, phone_visible, gender, fellowship, local_church]
      );

      // Create default notification preferences
      await db.query(
        'INSERT INTO notification_preferences (user_id) VALUES (?)',
        [result.insertId]
      );

      // Create streak record
      await db.query(
        'INSERT INTO streaks (user_id) VALUES (?)',
        [result.insertId]
      );

      // Generate JWT
      const token = jwt.sign(
        { id: result.insertId, email, role: 'member' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: result.insertId,
          email,
          first_name,
          last_name,
          role: 'member'
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: { message: 'Registration failed', status: 500 } });
    }
  }
);

// Login
router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Find user
      const [users] = await db.query(
        'SELECT id, email, password, first_name, last_name, role, avatar_url, is_active, phone_number, phone_visible FROM users WHERE email = ?',
        [email]
      );

      if (users.length === 0) {
        return res.status(401).json({ error: { message: 'Invalid credentials', status: 401 } });
      }

      const user = users[0];

      if (!user.is_active) {
        return res.status(403).json({ error: { message: 'Account is deactivated', status: 403 } });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: { message: 'Invalid credentials', status: 401 } });
      }

      // Generate JWT
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          avatar_url: user.avatar_url,
          phone_number: user.phone_number,
          phone_visible: user.phone_visible
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: { message: 'Login failed', status: 500 } });
    }
  }
);

// Verify token
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: { message: 'No token provided', status: 401 } });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const [users] = await db.query(
      'SELECT id, email, first_name, last_name, role, avatar_url, phone_number, phone_visible FROM users WHERE id = ? AND is_active = TRUE',
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: { message: 'Invalid token', status: 401 } });
    }

    res.json({ user: users[0] });
  } catch (error) {
    res.status(401).json({ error: { message: 'Invalid token', status: 401 } });
  }
});

export default router;
