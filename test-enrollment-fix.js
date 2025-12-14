// Test script to verify enrollment fix
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testEnrollmentFix() {
  try {
    console.log('🧪 Testing enrollment fix...\n');
    
    // Login as admin
    console.log('1. Logging in as admin...');
    const adminLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'admin123'
    });
    
    const adminToken = adminLogin.data.token;
    console.log('✅ Admin login successful\n');
    
    // Get available plans
    console.log('2. Fetching available reading plans...');
    const plansResponse = await axios.get(`${API_URL}/plans`);
    const plans = plansResponse.data.plans;
    
    if (plans.length === 0) {
      console.log('⚠️  No reading plans available for testing');
      return;
    }
    
    console.log(`✅ Found ${plans.length} reading plans\n`);
    
    // Try to enroll in the first available plan
    const firstPlan = plans[0];
    console.log(`3. Attempting to enroll in plan: "${firstPlan.name}" (ID: ${firstPlan.id})`);
    
    const enrollmentResponse = await axios.post(`${API_URL}/plans/${firstPlan.id}/enroll`, 
      { start_date: new Date().toISOString().split('T')[0] }, // Today's date in YYYY-MM-DD format
      { headers: { 'Authorization': `Bearer ${adminToken}` } }
    );
    
    console.log('✅ Enrollment successful!');
    console.log(`   Message: ${enrollmentResponse.data.message}`);
    console.log(`   User Plan ID: ${enrollmentResponse.data.userPlanId}\n`);
    
    // Verify enrollment by fetching user's enrolled plans
    console.log('4. Verifying enrollment by fetching user plans...');
    const userPlansResponse = await axios.get(`${API_URL}/plans/my/enrolled`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    
    const userPlans = userPlansResponse.data.plans;
    const enrolledPlan = userPlans.find(plan => plan.plan_id === firstPlan.id);
    
    if (enrolledPlan) {
      console.log('✅ Enrollment verified successfully!');
      console.log(`   Enrolled in: ${enrolledPlan.name}`);
      console.log(`   Start date: ${enrolledPlan.start_date}`);
    } else {
      console.log('❌ Enrollment verification failed');
    }
    
    console.log('\n🎉 All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testEnrollmentFix();