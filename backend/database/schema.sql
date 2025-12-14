-- Bible Reading System Database Schema

CREATE DATABASE IF NOT EXISTS bible_reading_db;
USE bible_reading_db;

-- Users Table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role ENUM('user', 'leader', 'admin') DEFAULT 'user',
  avatar_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Reading Plans Table
CREATE TABLE reading_plans (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  plan_type ENUM('annual', 'chronological', 'topical', 'seasonal', 'custom') DEFAULT 'annual',
  duration_days INT NOT NULL,
  is_public BOOLEAN DEFAULT TRUE,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Reading Plan Days (daily schedule)
CREATE TABLE reading_plan_days (
  id INT PRIMARY KEY AUTO_INCREMENT,
  plan_id INT NOT NULL,
  day_number INT NOT NULL,
  book VARCHAR(100) NOT NULL,
  chapter_start INT NOT NULL,
  chapter_end INT NOT NULL,
  verse_start INT,
  verse_end INT,
  notes TEXT,
  FOREIGN KEY (plan_id) REFERENCES reading_plans(id) ON DELETE CASCADE,
  UNIQUE KEY unique_plan_day (plan_id, day_number)
);

-- User Reading Plans (enrollment)
CREATE TABLE user_reading_plans (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  plan_id INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  current_day INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id) REFERENCES reading_plans(id) ON DELETE CASCADE
);

-- Reading Progress Table
CREATE TABLE reading_progress (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  user_plan_id INT NOT NULL,
  plan_day_id INT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completion_date TIMESTAMP,
  reading_duration_minutes INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (user_plan_id) REFERENCES user_reading_plans(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_day_id) REFERENCES reading_plan_days(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_day (user_id, user_plan_id, plan_day_id)
);

-- Groups Table
CREATE TABLE groups (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  group_type ENUM('family', 'small_group', 'church', 'other') DEFAULT 'small_group',
  leader_id INT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Group Members Table
CREATE TABLE group_members (
  id INT PRIMARY KEY AUTO_INCREMENT,
  group_id INT NOT NULL,
  user_id INT NOT NULL,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_group_member (group_id, user_id)
);

-- Notes and Highlights Table
CREATE TABLE notes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book VARCHAR(100) NOT NULL,
  chapter INT NOT NULL,
  verse_start INT,
  verse_end INT,
  note_type ENUM('note', 'highlight') DEFAULT 'note',
  content TEXT,
  highlight_color VARCHAR(20),
  is_private BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Gamification - Badges Table
CREATE TABLE badges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  badge_type ENUM('streak', 'completion', 'milestone', 'special') DEFAULT 'completion',
  icon_url VARCHAR(500),
  requirement_value INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Badges Table
CREATE TABLE user_badges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  badge_id INT NOT NULL,
  earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_badge (user_id, badge_id)
);

-- Streaks Table
CREATE TABLE streaks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_reading_date DATE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_streak (user_id)
);

-- Leaderboard (computed from progress)
CREATE TABLE leaderboard (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  group_id INT,
  period ENUM('daily', 'weekly', 'monthly', 'all_time') DEFAULT 'all_time',
  score INT DEFAULT 0,
  rank INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- Community - Discussion Boards
CREATE TABLE discussion_topics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  created_by INT NOT NULL,
  group_id INT,
  topic_type ENUM('general', 'prayer', 'question', 'testimony') DEFAULT 'general',
  is_pinned BOOLEAN DEFAULT FALSE,
  is_locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

-- Discussion Comments
CREATE TABLE discussion_comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  topic_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  parent_comment_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (topic_id) REFERENCES discussion_topics(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_comment_id) REFERENCES discussion_comments(id) ON DELETE CASCADE
);

-- Prayer Requests
CREATE TABLE prayer_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  group_id INT,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  is_answered BOOLEAN DEFAULT FALSE,
  prayer_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL
);

-- Prayer Request Prayers (who prayed)
CREATE TABLE prayer_request_prayers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  prayer_request_id INT NOT NULL,
  user_id INT NOT NULL,
  prayed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prayer_request_id) REFERENCES prayer_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_prayer (prayer_request_id, user_id)
);

-- Notifications Table
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  notification_type ENUM('reading_reminder', 'group_update', 'badge_earned', 'prayer_request', 'comment_reply') NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  link_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Push Subscriptions (for web push notifications)
CREATE TABLE push_subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User Notification Preferences
CREATE TABLE notification_preferences (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  email_notifications BOOLEAN DEFAULT TRUE,
  push_notifications BOOLEAN DEFAULT TRUE,
  daily_reminder BOOLEAN DEFAULT TRUE,
  reminder_time TIME DEFAULT '08:00:00',
  group_updates BOOLEAN DEFAULT TRUE,
  prayer_updates BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_prefs (user_id)
);

-- Church/Organization Integration
CREATE TABLE organizations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  contact_email VARCHAR(255),
  external_system_id VARCHAR(255),
  api_key VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Organization Members
CREATE TABLE organization_members (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organization_id INT NOT NULL,
  user_id INT NOT NULL,
  external_member_id VARCHAR(255),
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_org_member (organization_id, user_id)
);

-- Events (church events integration)
CREATE TABLE events (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organization_id INT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_date DATETIME NOT NULL,
  location VARCHAR(255),
  external_event_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- Offline Content Cache (for offline reading)
CREATE TABLE offline_content (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book VARCHAR(100) NOT NULL,
  chapter INT NOT NULL,
  content TEXT,
  downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_reading_progress_user ON reading_progress(user_id, completed);
CREATE INDEX idx_reading_progress_date ON reading_progress(completion_date);
CREATE INDEX idx_notes_user ON notes(user_id);
CREATE INDEX idx_notes_reference ON notes(book, chapter);
CREATE INDEX idx_group_members ON group_members(group_id, user_id);
CREATE INDEX idx_discussion_topics ON discussion_topics(group_id, created_at);
CREATE INDEX idx_prayer_requests ON prayer_requests(group_id, created_at);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_streaks_user ON streaks(user_id);

-- Insert Default Reading Plans
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public) VALUES
('One Year Bible Reading Plan', 'Read the entire Bible in one year with daily readings', 'annual', 365, TRUE),
('Chronological Bible Reading Plan', 'Read the Bible in chronological order over one year', 'chronological', 365, TRUE),
('90 Day Bible Reading Plan', 'Read the entire Bible in 90 days', 'annual', 90, TRUE);

-- Insert Default Badges
INSERT INTO badges (name, description, badge_type, requirement_value) VALUES
('First Step', 'Complete your first reading', 'milestone', 1),
('Week Warrior', 'Maintain a 7-day reading streak', 'streak', 7),
('Month Master', 'Maintain a 30-day reading streak', 'streak', 30),
('Century Club', 'Maintain a 100-day reading streak', 'streak', 100),
('Bible Scholar', 'Complete an entire reading plan', 'completion', 1),
('Dedicated Reader', 'Complete 3 reading plans', 'completion', 3),
('Note Taker', 'Create 50 notes or highlights', 'milestone', 50),
('Prayer Warrior', 'Pray for 100 prayer requests', 'milestone', 100),
('Community Builder', 'Post 25 discussion topics or comments', 'milestone', 25);
