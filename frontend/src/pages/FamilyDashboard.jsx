import { useState, useEffect } from 'react';
import { Users, User, Heart, CheckCircle, XCircle, Clock, Home, Baby, UserCheck } from 'lucide-react';
import { userAPI, groupAPI, mentorAPI } from '../services/api';
import './FamilyDashboard.css';

const FamilyDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [familyGroups, setFamilyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mentors, setMentors] = useState({});

  useEffect(() => {
    loadFamilyData();
  }, []);

  const loadFamilyData = async () => {
    try {
      const [profileRes, groupsRes] = await Promise.all([
        userAPI.getProfile(),
        groupAPI.getMy()
      ]);

      setProfile(profileRes.data);
      
      // Filter only family groups
      const familyGroupsData = groupsRes.data.groups.filter(group => group.group_type === 'family');
      setFamilyGroups(familyGroupsData);

      // Load mentors for each family group
      const mentorsData = {};
      for (const group of familyGroupsData) {
        try {
          const mentorsRes = await mentorAPI.getGroupMentors(group.id);
          mentorsData[group.id] = mentorsRes.data.mentors;
        } catch (error) {
          console.error(`Error loading mentors for group ${group.id}:`, error);
        }
      }
      setMentors(mentorsData);
    } catch (error) {
      console.error('Error loading family data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="status-badge approved">
            <CheckCircle size={16} />
            Approved
          </span>
        );
      case 'not_approved':
        return (
          <span className="status-badge not-approved">
            <XCircle size={16} />
            Not Approved
          </span>
        );
      case 'assigned':
        return (
          <span className="status-badge assigned">
            <Clock size={16} />
            Family Assigned
          </span>
        );
      default:
        return (
          <span className="status-badge pending">
            <Clock size={16} />
            Pending
          </span>
        );
    }
  };

  const getMentorBadge = (mentor) => {
    // Simple heuristic: if first name suggests female, show Mom badge
    const isLikelyFemale = ['mary', 'sarah', 'jane', 'lisa', 'anna', 'emma', 'olivia', 'ava', 'sophia', 'isabella'].some(name => 
      mentor.first_name.toLowerCase().includes(name)
    );
    
    return (
      <div className="mentor-badge">
        <div className="mentor-icon">
          {isLikelyFemale ? <Baby size={16} /> : <UserCheck size={16} />}
        </div>
        <span className="mentor-label">{isLikelyFemale ? 'Mom' : 'Dad'}</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="family-dashboard">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading your family dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="family-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <Home size={32} className="header-icon" />
          <div>
            <h1>Your Family</h1>
            <p className="subtitle">Welcome to your family dashboard</p>
          </div>
        </div>
        {getStatusBadge('approved')}
      </div>

      {familyGroups.length === 0 ? (
        <div className="empty-state">
          <Users size={48} />
          <h3>No Family Groups Yet</h3>
          <p>You haven't been assigned to any family groups yet.</p>
        </div>
      ) : (
        <div className="family-groups-grid">
          {familyGroups.map((group) => (
            <div key={group.id} className="family-card">
              <div className="family-card-header">
                <div className="family-info">
                  <h3>{group.name}</h3>
                  <p className="family-section">Section: {group.section}</p>
                  <p className="family-stream">Stream: {group.stream}</p>
                </div>
                {getStatusBadge('approved')}
              </div>

              <div className="family-details">
                <div className="detail-item">
                  <Users size={16} />
                  <span>{group.member_count} / {group.max_members || 10} members</span>
                </div>
                <div className="detail-item">
                  <Home size={16} />
                  <span>{group.meeting_location || 'Mulu Wongel Church'}</span>
                </div>
              </div>

              <div className="family-mentors">
                <h4>Mentors</h4>
                {mentors[group.id] && mentors[group.id].length > 0 ? (
                  <div className="mentors-list">
                    {mentors[group.id].map((mentor) => (
                      <div key={mentor.id} className="mentor-item">
                        <div className="mentor-info">
                          <div className="mentor-avatar">
                            {mentor.first_name?.charAt(0)}{mentor.last_name?.charAt(0)}
                          </div>
                          <div>
                            <div className="mentor-name">
                              {mentor.first_name} {mentor.last_name}
                            </div>
                            {getMentorBadge(mentor)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-mentors">No mentors assigned yet</p>
                )}
              </div>

              <div className="family-actions">
                <button className="btn btn-primary">
                  <Heart size={16} />
                  Family Activities
                </button>
                <button className="btn btn-secondary">
                  <Users size={16} />
                  View Members
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="family-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>{familyGroups.length}</h3>
            <p>Family Groups</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <User size={24} />
          </div>
          <div className="stat-content">
            <h3>
              {familyGroups.reduce((total, group) => total + (group.member_count || 0), 0)}
            </h3>
            <p>Total Members</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <UserCheck size={24} />
          </div>
          <div className="stat-content">
            <h3>
              {Object.values(mentors).reduce((total, groupMentors) => total + (groupMentors?.length || 0), 0)}
            </h3>
            <p>Total Mentors</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FamilyDashboard;