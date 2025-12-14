// Migration script to add phone_visible column to existing databases
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'backend', 'bible_reading.db');
const db = new Database(dbPath);

console.log('🔄 Running migration to add phone_visible column...');

try {
  // Check if phone_visible column already exists
  const columns = db.prepare("PRAGMA table_info(users)").all();
  const hasPhoneVisibleColumn = columns.some(column => column.name === 'phone_visible');
  
  if (hasPhoneVisibleColumn) {
    console.log('✅ phone_visible column already exists');
  } else {
    // Add phone_visible column with default value of 1 (visible)
    db.exec('ALTER TABLE users ADD COLUMN phone_visible INTEGER DEFAULT 1');
    console.log('✅ phone_visible column added successfully');
  }
  
  // Update existing users to have phone_visible = 1 if they have a phone number
  const updateStmt = db.prepare(`
    UPDATE users 
    SET phone_visible = CASE 
      WHEN phone_number IS NOT NULL AND phone_number != '' THEN 1 
      ELSE 0 
    END
    WHERE phone_visible IS NULL
  `);
  
  const result = updateStmt.run();
  console.log(`✅ Updated ${result.changes} users with phone visibility settings`);
  
  console.log('🎉 Migration completed successfully!');
  
} catch (error) {
  if (error.message.includes('duplicate column name')) {
    console.log('✅ phone_visible column already exists');
  } else {
    console.error('❌ Migration failed:', error.message);
  }
} finally {
  db.close();
}