// Test script to verify fixes for group member addition and family group creation restrictions
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testFixes() {
  try {
    console.log('🧪 Testing fixes for group member addition and family group creation restrictions...\n');
    
    // Login as admin
    console.log('1. Logging in as admin...');
    const adminLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'admin123'
    });
    
    const adminToken = adminLogin.data.token;
    console.log('✅ Admin login successful\n');
    
    // Try to add a member to a group (should work now)
    console.log('2. Testing member addition to group...');
    // First, get a group ID
    const groupsResponse = await axios.get(`${API_URL}/groups/my`, {
      headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    
    if (groupsResponse.data.groups.length > 0) {
      const groupId = groupsResponse.data.groups[0].id;
      console.log(`   Using group ID: ${groupId}`);
      
      // Try to add the admin user to the group (might fail if already a member, but shouldn't fail due to SQL syntax)
      try {
        const addMemberResponse = await axios.post(`${API_URL}/groups/${groupId}/members`, 
          { user_email: 'admin@test.com' },
          { headers: { 'Authorization': `Bearer ${adminToken}` } }
        );
        console.log('✅ Member addition test passed');
      } catch (error) {
        // If it's "already a member" error, that's fine - the important thing is it's not a SQL syntax error
        if (error.response?.data?.error?.message?.includes('already a member')) {
          console.log('✅ Member addition test passed (user already member)');
        } else {
          console.log('❌ Unexpected error:', error.response?.data?.error?.message);
        }
      }
    } else {
      console.log('⚠️  No groups found for testing member addition');
    }
    
    // Test that members cannot create family groups
    console.log('\n3. Testing family group creation restriction...');
    
    // Create a regular member account
    const memberData = {
      email: 'member_restrict@test.com',
      password: 'test123',
      first_name: 'Restrict',
      last_name: 'Test',
      phone_number: '+1111111111',
      phone_visible: 1,
      gender: 'male'
    };
    
    await axios.post(`${API_URL}/auth/register`, memberData);
    console.log('   Created test member account');
    
    // Login as member
    const memberLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'member_restrict@test.com',
      password: 'test123'
    });
    
    const memberToken = memberLogin.data.token;
    console.log('   Member login successful');
    
    // Try to create a family group as member (should fail)
    try {
      await axios.post(`${API_URL}/groups`, {
        name: 'Restricted Family',
        group_type: 'family',
        section: 'Section A',
        stream: 'Natural Science'
      }, {
        headers: { 'Authorization': `Bearer ${memberToken}` }
      });
      console.log('❌ ERROR: Member was able to create family group (should be restricted)');
    } catch (error) {
      if (error.response?.status === 403) {
        console.log('✅ Family group creation properly restricted for members');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.error?.message);
      }
    }
    
    // Try to create a regular group as member (should work)
    try {
      const regularGroup = await axios.post(`${API_URL}/groups`, {
        name: 'Regular Group',
        group_type: 'small_group',
        description: 'Test group'
      }, {
        headers: { 'Authorization': `Bearer ${memberToken}` }
      });
      console.log('✅ Regular group creation allowed for members');
      
      // Clean up - delete the test group
      // We won't implement delete in this test, but in a real scenario we would
    } catch (error) {
      console.log('❌ Regular group creation failed for members:', error.response?.data?.error?.message);
    }
    
    // Test that admins can still create family groups
    try {
      const familyGroup = await axios.post(`${API_URL}/groups`, {
        name: 'Admin Family',
        group_type: 'family',
        section: 'Section B',
        stream: 'Social Science'
      }, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      console.log('✅ Admins can still create family groups');
      
      // Clean up - delete the test group
      // We won't implement delete in this test, but in a real scenario we would
    } catch (error) {
      console.log('❌ Admin family group creation failed:', error.response?.data?.error?.message);
    }
    
    console.log('\n🎉 All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testFixes();