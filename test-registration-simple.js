// Simple registration test
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testRegistration() {
  try {
    console.log('Testing user registration...');
    
    const userData = {
      email: 'testuser@example.com',
      password: 'password123',
      first_name: 'Test',
      last_name: 'User',
      phone_number: '1234567890',
      gender: 'male',
      fellowship: 'HU Main Campus'
    };
    
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    console.log('✅ Registration successful!', response.data.message);
    
    // Test login with the same credentials
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'testuser@example.com',
      password: 'password123'
    });
    console.log('✅ Login successful!', loginResponse.data.message);
    
    console.log('\n🎉 All tests passed! Registration is working correctly.');
    
  } catch (error) {
    console.error('❌ Registration test failed:', error.response?.data || error.message);
  }
}

testRegistration();