// Test admin login
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testAdminLogin() {
  try {
    console.log('🔐 Testing admin login...');
    
    // Login as admin
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'admin123'
    });
    
    console.log('✅ Login successful!');
    console.log(`👋 Welcome, ${response.data.user.first_name} ${response.data.user.last_name}`);
    console.log(`🛡️  Role: ${response.data.user.role}`);
    console.log(`🔑 Token: ${response.data.token.substring(0, 20)}...`);
    
    // Test admin-only endpoint
    const usersResponse = await axios.get(`${API_URL}/users/admin/users`, {
      headers: {
        'Authorization': `Bearer ${response.data.token}`
      }
    });
    
    console.log(`👥 Found ${usersResponse.data.users.length} users in the system`);
    
  } catch (error) {
    if (error.response) {
      console.error('❌ Login failed:', error.response.data.error.message);
    } else {
      console.error('❌ Error:', error.message);
    }
  }
}

testAdminLogin();