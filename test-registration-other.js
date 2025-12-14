// Test registration with "Other" church functionality
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testRegistrationWithOtherChurch() {
  try {
    console.log('Testing user registration with "Other" church...');
    
    const userData = {
      email: 'test2@example.com',
      password: 'password123',
      first_name: 'Test2',
      last_name: 'User2',
      phone_number: '0987654321',
      gender: 'female',
      local_church: 'My Custom Church'
    };
    
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    console.log('Registration with "Other" church successful!', response.data);
    
    // Test login with the same credentials
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'test2@example.com',
      password: 'password123'
    });
    console.log('Login successful!', loginResponse.data);
    
  } catch (error) {
    console.error('Registration test with "Other" church failed:', error.response?.data || error.message);
  }
}

testRegistrationWithOtherChurch();