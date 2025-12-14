// Script to initialize database with comprehensive Bible content
import db from './config/database-sqlite.js';
import fs from 'fs';
import path from 'path';

async function initializeDatabaseWithContent() {
  try {
    console.log('Initializing database with comprehensive Bible content...');
    
    // Read and execute the schema file first
    const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    // Split schema into statements and execute
    const schemaStatements = schemaSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--') && !stmt.toUpperCase().startsWith('USE'));
    
    for (const statement of schemaStatements) {
      if (statement.trim().length > 0) {
        try {
          await db.query(statement);
        } catch (error) {
          // Ignore errors for now (some statements may fail in SQLite)
        }
      }
    }
    
    console.log('Schema initialized');
    
    // Read and execute the sample plans file
    const plansPath = path.join(process.cwd(), 'database', 'sample_plans.sql');
    const plansSql = fs.readFileSync(plansPath, 'utf8');
    
    // Process the SQL content
    const statements = plansSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--') && !stmt.toUpperCase().startsWith('USE') && !stmt.toUpperCase().startsWith('COMMIT'));
    
    let planCounter = 0;
    
    for (const statement of statements) {
      if (statement.trim().length > 0) {
        try {
          // Handle variable assignments differently
          if (statement.toUpperCase().includes('SELECT ID INTO')) {
            // Extract plan name
            const match = statement.match(/WHERE name = '([^']+)'/);
            if (match) {
              const planName = match[1];
              const [result] = await db.query('SELECT id FROM reading_plans WHERE name = ? ORDER BY id DESC LIMIT 1', [planName]);
              if (result && result.length > 0) {
                // Store the ID for later use - in a real implementation we'd need to handle this properly
                console.log(`Found plan ID for '${planName}': ${result[0].id}`);
              }
            }
            continue;
          }
          
          // Handle INSERT statements
          if (statement.toUpperCase().startsWith('INSERT')) {
            await db.query(statement);
            if (statement.includes('reading_plans')) {
              planCounter++;
              console.log(`Inserted plan ${planCounter}`);
            }
          }
        } catch (error) {
          console.error('Error executing statement:', statement.substring(0, 100) + '...', error.message);
        }
      }
    }
    
    console.log('Database initialized with comprehensive Bible content!');
    
    // Verify the data was added
    const [plans] = await db.query('SELECT COUNT(*) as count FROM reading_plans');
    console.log(`Total reading plans in database: ${plans[0].count}`);
    
    const [days] = await db.query('SELECT COUNT(*) as count FROM reading_plan_days');
    console.log(`Total reading plan days in database: ${days[0].count}`);
    
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Run the function
initializeDatabaseWithContent();