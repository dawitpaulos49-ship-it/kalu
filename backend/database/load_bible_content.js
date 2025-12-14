// Script to add comprehensive Bible content to reading plans
import db from './config/database-sqlite.js';
import fs from 'fs';
import path from 'path';

async function addBibleContent() {
  try {
    console.log('Adding comprehensive Bible content to reading plans...');
    
    // Read the SQL file
    const sqlFilePath = path.join(process.cwd(), 'database', 'bible_content_plans.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // Split the SQL content into individual statements
    // Note: This is a simple splitter and may not work for complex SQL
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    // Execute each statement
    for (const statement of statements) {
      if (statement.toUpperCase().startsWith('SELECT')) {
        // Skip SELECT statements for now
        continue;
      }
      
      if (statement.toUpperCase().startsWith('USE') || 
          statement.toUpperCase().startsWith('SET') ||
          statement.toUpperCase().startsWith('--') ||
          statement.toUpperCase().startsWith('COMMIT')) {
        // Skip these statements
        continue;
      }
      
      try {
        await db.query(statement);
        console.log('Executed:', statement.substring(0, 50) + '...');
      } catch (error) {
        console.error('Error executing statement:', statement.substring(0, 100) + '...', error.message);
      }
    }
    
    console.log('Bible content added successfully!');
    
    // Verify the data was added
    const [plans] = await db.query('SELECT COUNT(*) as count FROM reading_plans');
    console.log(`Total reading plans in database: ${plans[0].count}`);
    
    const [days] = await db.query('SELECT COUNT(*) as count FROM reading_plan_days');
    console.log(`Total reading plan days in database: ${days[0].count}`);
    
  } catch (error) {
    console.error('Error adding Bible content:', error);
  }
}

// Run the function
addBibleContent();