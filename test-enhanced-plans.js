// Test enhanced reading plans feature
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testReadingPlans() {
  try {
    console.log('Testing enhanced reading plans feature...');
    
    // Get all reading plans
    const response = await axios.get(`${API_URL}/plans`);
    console.log('✅ Successfully retrieved reading plans');
    console.log(`Found ${response.data.plans.length} plans`);
    
    // Display plan information
    response.data.plans.forEach((plan, index) => {
      console.log(`${index + 1}. ${plan.name} (${plan.plan_type}) - ${plan.duration_days} days`);
    });
    
    console.log('\n🎉 Enhanced reading plans feature is working correctly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testReadingPlans();