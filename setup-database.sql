-- Quick Database Setup Script
-- Run this in MySQL to set up your Bible Reading System database

-- Create the database
CREATE DATABASE IF NOT EXISTS bible_reading_db;

-- Use the database
USE bible_reading_db;

-- Show success message
SELECT 'Database created successfully! Now run the schema.sql file.' AS Status;

-- Instructions to run schema:
-- In MySQL Command Line or Workbench, execute:
-- SOURCE C:/Users/Dave/Desktop/Almazcode/backend/database/schema.sql;
-- 
-- Or in terminal:
-- mysql -u root -p bible_reading_db < C:/Users/Dave/Desktop/Almazcode/backend/database/schema.sql
