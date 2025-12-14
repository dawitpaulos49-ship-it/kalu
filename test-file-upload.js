// Test script to verify file upload functionality for custom plans
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testFileUpload() {
  try {
    console.log('🧪 Testing file upload functionality for custom plans...\n');
    
    // Login as admin
    console.log('1. Logging in as admin...');
    const adminLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'admin123'
    });
    
    const adminToken = adminLogin.data.token;
    console.log('✅ Admin login successful\n');
    
    // Test file parsing endpoint
    console.log('2. Testing file parsing endpoint...');
    
    // Create a sample CSV file content
    const csvContent = `Book,Chapter Start,Chapter End,Verse Start,Verse End,Notes
Genesis,1,1,,,The Creation Story
Genesis,2,2,,,Adam and Eve
Exodus,1,2,,,The Israelites in Egypt
Matthew,5,7,,,Sermon on the Mount
John,3,3,,,For God So Loved the World`;
    
    // Write to a temporary file
    const fs = await import('fs');
    const path = await import('path');
    const os = await import('os');
    
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, 'test_plan.csv');
    fs.writeFileSync(tempFilePath, csvContent);
    
    // Create form data
    const FormData = (await import('form-data')).default;
    const formData = new FormData();
    formData.append('planFile', fs.createReadStream(tempFilePath));
    
    // Test file parsing
    const parseResponse = await axios.post(`${API_URL}/files/parse-file`, formData, {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        ...formData.getHeaders()
      }
    });
    
    console.log('✅ File parsing successful');
    console.log(`   Parsed ${parseResponse.data.count} days from file`);
    console.log(`   Sample day: ${JSON.stringify(parseResponse.data.days[0])}\n`);
    
    // Test creating a custom plan with the parsed data
    console.log('3. Testing custom plan creation with parsed data...');
    
    const createResponse = await axios.post(`${API_URL}/plans/custom`, {
      name: 'Test File Upload Plan',
      description: 'Plan created from file upload test',
      plan_type: 'custom',
      days: parseResponse.data.days
    }, {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });
    
    console.log('✅ Custom plan creation successful');
    console.log(`   Plan ID: ${createResponse.data.planId}`);
    console.log(`   Message: ${createResponse.data.message}\n`);
    
    // Clean up temp file
    fs.unlinkSync(tempFilePath);
    
    console.log('🎉 All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testFileUpload();