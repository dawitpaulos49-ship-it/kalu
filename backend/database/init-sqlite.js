import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '..', 'bible_reading.db');

// Delete existing database if it exists
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('🗑️  Removed existing database');
}

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

console.log('📦 Creating SQLite database...');

// Create tables (SQLite compatible version)
db.exec(`
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone_number VARCHAR(20),
  phone_visible INTEGER DEFAULT 1,
  gender TEXT CHECK(gender IN ('male', 'female')),
  fellowship TEXT CHECK(fellowship IN ('HU Main Campus', 'HU Agri Campus', 'HU Refferal Campus', 'HU Daye Campus', 'HU Yirgalem Campus')),
  local_church VARCHAR(255),
  role TEXT CHECK(role IN ('admin', 'mentor', 'member')) DEFAULT 'member',
  avatar_url VARCHAR(500),
  is_active INTEGER DEFAULT 1,
  email_verified INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Reading Plans Table
CREATE TABLE reading_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  plan_type TEXT CHECK(plan_type IN ('annual', 'chronological', 'topical', 'seasonal', 'custom')) DEFAULT 'annual',
  duration_days INTEGER NOT NULL,
  is_public INTEGER DEFAULT 1,
  created_by INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Reading Plan Days
CREATE TABLE reading_plan_days (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id INTEGER NOT NULL,
  day_number INTEGER NOT NULL,
  book VARCHAR(100) NOT NULL,
  chapter_start INTEGER NOT NULL,
  chapter_end INTEGER NOT NULL,
  verse_start INTEGER,
  verse_end INTEGER,
  notes TEXT,
  FOREIGN KEY (plan_id) REFERENCES reading_plans(id) ON DELETE CASCADE,
  UNIQUE(plan_id, day_number)
);

-- User Reading Plans
CREATE TABLE user_reading_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  plan_id INTEGER NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_active INTEGER DEFAULT 1,
  current_day INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id) REFERENCES reading_plans(id) ON DELETE CASCADE
);

-- Reading Progress
CREATE TABLE reading_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  user_plan_id INTEGER NOT NULL,
  plan_day_id INTEGER NOT NULL,
  completed INTEGER DEFAULT 0,
  completion_date DATETIME,
  reading_duration_minutes INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (user_plan_id) REFERENCES user_reading_plans(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_day_id) REFERENCES reading_plan_days(id) ON DELETE CASCADE,
  UNIQUE(user_id, user_plan_id, plan_day_id)
);

-- Groups
CREATE TABLE groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  group_type TEXT CHECK(group_type IN ('family', 'small_group', 'church', 'other')) DEFAULT 'family',
  leader_id INTEGER NOT NULL,
  section VARCHAR(100),
  stream TEXT CHECK(stream IN ('Natural Science', 'Social Science')),
  meeting_location VARCHAR(255) DEFAULT 'Mulu Wongel Church',
  max_members INTEGER DEFAULT 10,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Group Members
CREATE TABLE group_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active INTEGER DEFAULT 1,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(group_id, user_id)
);

-- Group Mentors
CREATE TABLE group_mentors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active INTEGER DEFAULT 1,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(group_id, user_id)
);

-- Notes and Highlights
CREATE TABLE notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  book VARCHAR(100) NOT NULL,
  chapter INTEGER NOT NULL,
  verse_start INTEGER,
  verse_end INTEGER,
  note_type TEXT CHECK(note_type IN ('note', 'highlight')) DEFAULT 'note',
  content TEXT,
  highlight_color VARCHAR(20),
  is_private INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Badges
CREATE TABLE badges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  badge_type TEXT CHECK(badge_type IN ('streak', 'completion', 'milestone', 'special')) DEFAULT 'completion',
  icon_url VARCHAR(500),
  requirement_value INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User Badges
CREATE TABLE user_badges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  badge_id INTEGER NOT NULL,
  earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE,
  UNIQUE(user_id, badge_id)
);

-- Streaks
CREATE TABLE streaks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_reading_date DATE,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  notification_type TEXT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  is_read INTEGER DEFAULT 0,
  link_url VARCHAR(500),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notification Preferences
CREATE TABLE notification_preferences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  email_notifications INTEGER DEFAULT 1,
  push_notifications INTEGER DEFAULT 1,
  daily_reminder INTEGER DEFAULT 1,
  reminder_time TIME DEFAULT '08:00:00',
  group_updates INTEGER DEFAULT 1,
  prayer_updates INTEGER DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Discussion Topics
CREATE TABLE discussion_topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  created_by INTEGER NOT NULL,
  group_id INTEGER,
  topic_type TEXT DEFAULT 'general',
  is_pinned INTEGER DEFAULT 0,
  is_locked INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- Discussion Comments
CREATE TABLE discussion_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  parent_comment_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (topic_id) REFERENCES discussion_topics(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_comment_id) REFERENCES discussion_comments(id) ON DELETE CASCADE
);

-- Prayer Requests
CREATE TABLE prayer_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  group_id INTEGER,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  is_anonymous INTEGER DEFAULT 0,
  is_answered INTEGER DEFAULT 0,
  prayer_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL
);

-- Prayer Request Prayers
CREATE TABLE prayer_request_prayers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prayer_request_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  prayed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prayer_request_id) REFERENCES prayer_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(prayer_request_id, user_id)
);
`);

// Insert default reading plans
db.exec(`
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public) VALUES
('One Year Bible Reading Plan', 'Read the entire Bible in one year with daily readings', 'annual', 365, 1),
('Chronological Bible Reading Plan', 'Read the Bible in chronological order over one year', 'chronological', 365, 1),
('Topical Bible Study Plan', 'Study key themes and topics throughout the Bible', 'topical', 180, 1),
('90 Day Bible Reading Plan', 'Read the entire Bible in 90 days', 'annual', 90, 1),
('7 Day Introduction', 'A week-long introduction to key Bible passages', 'custom', 7, 1);
`);

// Insert sample plan days for 7-day plan
db.exec(`
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(2, 1, 'Genesis', 1, 1, 'The Creation Story'),
(2, 2, 'Psalms', 23, 23, 'The Lord is My Shepherd'),
(2, 3, 'Proverbs', 3, 3, 'Trust in the Lord'),
(2, 4, 'Matthew', 5, 7, 'The Sermon on the Mount'),
(2, 5, 'John', 3, 3, 'For God So Loved the World'),
(2, 6, 'Romans', 8, 8, 'Life Through the Spirit'),
(2, 7, 'Revelation', 21, 21, 'The New Heaven and New Earth');
`);

// Insert sample plan days for Chronological plan (simplified)
db.exec(`
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(3, 1, 'Genesis', 1, 2, 'Creation and Early History'),
(3, 2, 'Genesis', 3, 5, 'Early Patriarchs'),
(3, 3, 'Genesis', 6, 11, 'The Flood and Tower of Babel');
`);

// Insert sample plan days for Topical plan (simplified)
db.exec(`
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(4, 1, 'John', 14, 17, 'Jesus'' Final Words'),
(4, 2, 'Romans', 8, 8, 'Life in the Spirit'),
(4, 3, 'Ephesians', 2, 3, 'Salvation by Grace');
`);

// Insert sample plan days for 90 Day plan (simplified)
db.exec(`
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(5, 1, 'Genesis', 1, 3, 'Creation and Early History'),
(5, 2, 'Genesis', 4, 7, 'Early Patriarchs'),
(5, 3, 'Genesis', 8, 11, 'The Flood');
`);

// Insert default badges
db.exec(`
INSERT INTO badges (name, description, badge_type, requirement_value) VALUES
('First Step', 'Complete your first reading', 'milestone', 1),
('Week Warrior', 'Maintain a 7-day reading streak', 'streak', 7),
('Month Master', 'Maintain a 30-day reading streak', 'streak', 30),
('Century Club', 'Maintain a 100-day reading streak', 'streak', 100),
('Bible Scholar', 'Complete an entire reading plan', 'completion', 1);
`);

console.log('✅ Database initialized successfully!');
console.log(`📁 Database created at: ${dbPath}`);

db.close();
