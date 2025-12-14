// Test registration with "None" affiliation
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testRegistrationWithNoneAffiliation() {
  try {
    console.log('Testing user registration with "None" affiliation...');
    
    const userData = {
      email: 'test3@example.com',
      password: 'password123',
      first_name: 'Test3',
      last_name: 'User3',
      phone_number: '1112223333',
      gender: 'male'
      // No fellowship or local_church specified
    };
    
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    console.log('Registration with "None" affiliation successful!', response.data);
    
    // Test login with the same credentials
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'test3@example.com',
      password: 'password123'
    });
    console.log('Login successful!', loginResponse.data);
    
  } catch (error) {
    console.error('Registration test with "None" affiliation failed:', error.response?.data || error.message);
  }
}

testRegistrationWithNoneAffiliation();