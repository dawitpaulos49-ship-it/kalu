import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '..', 'bible_reading.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Test database connection
export const testConnection = async () => {
  try {
    const result = db.prepare('SELECT 1 as test').get();
    console.log('✅ SQLite Database connected successfully');
    console.log(`📁 Database location: ${dbPath}`);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

// Helper to run MySQL-style queries with SQLite
export const query = (sql, params = []) => {
  try {
    // Convert boolean values to integers for SQLite
    const sanitizedParams = params.map(param => {
      if (typeof param === 'boolean') {
        return param ? 1 : 0;
      }
      return param;
    });
    
    // Convert MySQL INSERT syntax to get insertId
    if (sql.trim().toUpperCase().startsWith('INSERT')) {
      const stmt = db.prepare(sql);
      const result = stmt.run(...sanitizedParams);
      return [{ insertId: result.lastInsertRowid, affectedRows: result.changes }];
    }
    
    // For SELECT queries
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      const stmt = db.prepare(sql);
      const rows = stmt.all(...sanitizedParams);
      return [rows];
    }
    
    // For UPDATE/DELETE
    const stmt = db.prepare(sql);
    const result = stmt.run(...sanitizedParams);
    return [{ affectedRows: result.changes }];
  } catch (error) {
    console.error('Query error:', error.message);
    throw error;
  }
};

export default { query, testConnection };
