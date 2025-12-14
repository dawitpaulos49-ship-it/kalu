// Script to create an admin user in the database
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'backend', 'bible_reading.db');
const db = new Database(dbPath);

console.log('🔧 Creating admin user...');

try {
  // Check if admin user already exists
  const stmt = db.prepare('SELECT id FROM users WHERE email = ?');
  const existingUser = stmt.get('admin@test.com');
  
  if (existingUser) {
    console.log('⚠️  Admin user already exists');
    db.close();
    process.exit(0);
  }

  // Hash the password
  const saltRounds = 10;
  const hashedPassword = bcrypt.hashSync('admin123', saltRounds);

  // Insert admin user
  const insertStmt = db.prepare(`
    INSERT INTO users 
    (email, password, first_name, last_name, role, is_active, email_verified, created_at, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);

  const result = insertStmt.run(
    'admin@test.com',
    hashedPassword,
    'Admin',
    'User',
    'admin',
    1,
    1
  );

  // Create notification preferences
  const prefStmt = db.prepare(`
    INSERT INTO notification_preferences 
    (user_id, email_notifications, push_notifications, daily_reminder, group_updates, prayer_updates) 
    VALUES (?, 1, 1, 1, 1, 1)
  `);
  prefStmt.run(result.lastInsertRowid);

  // Create streak record
  const streakStmt = db.prepare('INSERT INTO streaks (user_id) VALUES (?)');
  streakStmt.run(result.lastInsertRowid);

  console.log('✅ Admin user created successfully!');
  console.log('📧 Email: admin@test.com');
  console.log('🔑 Password: admin123');
  console.log('🔒 Role: admin');

} catch (error) {
  console.error('❌ Error creating admin user:', error.message);
} finally {
  db.close();
}