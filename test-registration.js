// Test registration functionality
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testRegistration() {
  try {
    console.log('Testing user registration...');
    
    const userData = {
      email: 'test@example.com',
      password: 'password123',
      first_name: 'Test',
      last_name: 'User',
      phone_number: '1234567890',
      gender: 'male',
      fellowship: 'HU Main Campus'
    };
    
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    console.log('Registration successful!', response.data);
    
    // Test login with the same credentials
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Login successful!', loginResponse.data);
    
  } catch (error) {
    console.error('Registration test failed:', error.response?.data || error.message);
  }
}

testRegistration();