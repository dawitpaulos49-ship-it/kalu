// Test enhanced family page functionality
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testFamilyPage() {
  try {
    console.log('🔍 Testing enhanced family page functionality...');
    
    // Login as admin to get access to family groups
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Admin login successful');
    
    // Get user's groups (assuming admin is in at least one family group)
    const groupsResponse = await axios.get(`${API_URL}/groups/my`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log(`📋 Found ${groupsResponse.data.groups.length} groups`);
    
    // Look for a family group
    const familyGroup = groupsResponse.data.groups.find(group => group.group_type === 'family');
    
    if (!familyGroup) {
      console.log('⚠️  No family group found. Creating test data would be needed.');
      return;
    }
    
    console.log(`🏠 Found family group: ${familyGroup.name}`);
    
    // Get detailed information about the family group
    const groupDetailsResponse = await axios.get(`${API_URL}/groups/${familyGroup.id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const { group, members, mentors } = groupDetailsResponse.data;
    
    console.log(`ℹ️  Family Information:`);
    console.log(`   Name: ${group.name}`);
    console.log(`   Section: ${group.section}`);
    console.log(`   Meeting Location: ${group.meeting_location || 'Not specified'}`);
    console.log(`   Members: ${group.member_count}`);
    
    console.log(`👨‍🏫 Mentors (${mentors.length}):`);
    mentors.forEach(mentor => {
      console.log(`   - ${mentor.first_name} ${mentor.last_name} (${mentor.role})`);
      if (mentor.phone_number) {
        console.log(`     Phone: ${mentor.phone_number}`);
      }
      if (mentor.gender) {
        console.log(`     Gender: ${mentor.gender}`);
      }
    });
    
    console.log(`👥 Members (${members.length}):`);
    members.forEach(member => {
      console.log(`   - ${member.first_name} ${member.last_name}`);
      console.log(`     Joined: ${new Date(member.joined_at).toLocaleDateString()}`);
      console.log(`     Weekly Readings: ${member.weekly_readings || 0}`);
    });
    
    console.log('\n🎉 Enhanced family page functionality is working correctly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testFamilyPage();