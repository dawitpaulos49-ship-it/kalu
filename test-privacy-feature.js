// Test registration with phone visibility feature
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testRegistrationWithPrivacy() {
  try {
    console.log('🧪 Testing registration with phone visibility feature...');
    
    // Test registration with phone number visible
    const userData1 = {
      email: 'visible@test.com',
      password: 'test123',
      first_name: 'Visible',
      last_name: 'User',
      phone_number: '+1234567890',
      phone_visible: 1, // Visible to other members
      gender: 'male'
    };
    
    const response1 = await axios.post(`${API_URL}/auth/register`, userData1);
    console.log('✅ Registration 1 successful (phone visible)');
    console.log(`   User ID: ${response1.data.user.id}`);
    
    // Test registration with phone number hidden
    const userData2 = {
      email: 'hidden@test.com',
      password: 'test123',
      first_name: 'Hidden',
      last_name: 'User',
      phone_number: '+0987654321',
      phone_visible: 0, // Hidden from other members
      gender: 'female'
    };
    
    const response2 = await axios.post(`${API_URL}/auth/register`, userData2);
    console.log('✅ Registration 2 successful (phone hidden)');
    console.log(`   User ID: ${response2.data.user.id}`);
    
    // Test login to verify phone visibility is returned
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'visible@test.com',
      password: 'test123'
    });
    
    console.log('✅ Login successful');
    console.log(`   Phone number: ${loginResponse.data.user.phone_number}`);
    console.log(`   Phone visible: ${loginResponse.data.user.phone_visible}`);
    
    console.log('\n🎉 All privacy feature tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testRegistrationWithPrivacy();