import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '..', 'bible_reading.db');
const db = new Database(dbPath);

async function createTestAccounts() {
  try {
    console.log('🔧 Creating test accounts...\n');

    // Test accounts to create
    const accounts = [
      {
        email: 'admin@test.com',
        password: 'admin123',
        first_name: 'Admin',
        last_name: 'User',
        role: 'admin'
      },
      {
        email: 'leader@test.com',
        password: 'leader123',
        first_name: 'Sarah',
        last_name: 'Johnson',
        role: 'mentor'
      },
      {
        email: 'member1@test.com',
        password: 'member123',
        first_name: 'John',
        last_name: 'Smith',
        role: 'member'
      },
      {
        email: 'member2@test.com',
        password: 'member123',
        first_name: 'Mary',
        last_name: 'Williams',
        role: 'member'
      },
      {
        email: 'member3@test.com',
        password: 'member123',
        first_name: 'David',
        last_name: 'Brown',
        role: 'member'
      }
    ];

    for (const account of accounts) {
      // Check if user already exists
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(account.email);
      
      if (existing) {
        console.log(`ℹ️  ${account.email} already exists (ID: ${existing.id})`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(account.password, 10);

      // Insert user
      const result = db.prepare(`
        INSERT INTO users (email, password, first_name, last_name, role, is_active)
        VALUES (?, ?, ?, ?, ?, 1)
      `).run(account.email, hashedPassword, account.first_name, account.last_name, account.role);

      // Create notification preferences
      db.prepare('INSERT INTO notification_preferences (user_id) VALUES (?)').run(result.lastInsertRowid);

      // Create streak record
      db.prepare('INSERT INTO streaks (user_id) VALUES (?)').run(result.lastInsertRowid);

      console.log(`✅ Created ${account.role}: ${account.email} (ID: ${result.lastInsertRowid})`);
      console.log(`   Name: ${account.first_name} ${account.last_name}`);
      console.log(`   Password: ${account.password}\n`);
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 Test accounts created successfully!\n');
    console.log('📋 Account Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('👑 ADMIN ACCOUNT:');
    console.log('   Email: admin@test.com');
    console.log('   Password: admin123');
    console.log('   Role: System Administrator');
    console.log('');
    console.log('👤 MENTOR ACCOUNT:');
    console.log('   Email: leader@test.com');
    console.log('   Password: leader123');
    console.log('   Role: Mentor');
    console.log('');
    console.log('👥 MEMBER ACCOUNTS:');
    console.log('   1. member1@test.com / member123 (John Smith)');
    console.log('   2. member2@test.com / member123 (Mary Williams)');
    console.log('   3. member3@test.com / member123 (David Brown)');
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('🌐 Login at: http://localhost:5173/login');
    console.log('');

  } catch (error) {
    console.error('❌ Error creating test accounts:', error);
    throw error;
  } finally {
    db.close();
  }
}

createTestAccounts();