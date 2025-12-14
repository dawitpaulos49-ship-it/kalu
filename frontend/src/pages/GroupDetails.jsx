import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Calendar, TrendingUp, User, ArrowLeft, BookOpen, Flame, Phone } from 'lucide-react';
import { groupAPI } from '../services/api';
import './GroupDetails.css';

const GroupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('members');

  useEffect(() => {
    loadGroupDetails();
  }, [id]);

  const loadGroupDetails = async () => {
    try {
      const response = await groupAPI.getById(id);
      setGroup(response.data.group);
      setMembers(response.data.members || []);
      setMentors(response.data.mentors || []);
    } catch (error) {
      console.error('Error loading group details:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="container group-details">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading family details...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="container group-details">
        <div className="error-state">
          <h2>Family not found</h2>
          <p>The requested family could not be found.</p>
          <button className="btn-primary" onClick={() => navigate('/groups')}>
            <ArrowLeft size={16} />
            Back to Families
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container group-details">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/groups')}>
          <ArrowLeft size={20} />
          Back to Families
        </button>
        
        <div className="group-header">
          <div className="group-info">
            <h1>{group.name}</h1>
            <p className="group-type">{group.group_type === 'family' ? 'Family Group' : group.group_type}</p>
            
            {group.group_type === 'family' && (
              <div className="family-details">
                <p><strong>Section:</strong> {group.section}</p>
                <p><strong>Meeting Location:</strong> {group.meeting_location || 'Mulu Wongel Church'}</p>
              </div>
            )}
          </div>
          
          <div className="group-stats">
            <div className="stat">
              <Users size={20} />
              <div>
                <p className="stat-number">{group.member_count}</p>
                <p className="stat-label">Members</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mentors Section */}
      {group.group_type === 'family' && mentors.length > 0 && (
        <div className="mentors-section">
          <h2>Family Mentors</h2>
          <div className="mentors-grid">
            {mentors.map(mentor => (
              <div key={mentor.id} className="mentor-card">
                <div className="mentor-info">
                  <div className="mentor-avatar">
                    {mentor.first_name?.charAt(0)}{mentor.last_name?.charAt(0)}
                  </div>
                  <div className="mentor-details">
                    <h3>{mentor.first_name} {mentor.last_name}</h3>
                    <div className="mentor-role">
                      <span className="role-badge">{mentor.role === 'admin' ? 'Admin' : 'Mentor'}</span>
                      {mentor.gender && <span className="gender-badge">{mentor.gender}</span>}
                    </div>
                    {mentor.phone_number && (
                      <div className="mentor-contact">
                        <Phone size={16} />
                        <span>{mentor.phone_number}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'members' ? 'active' : ''}`}
          onClick={() => setActiveTab('members')}
        >
          Members
        </button>
        <button 
          className={`tab ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          Family Details
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'members' && (
          <div className="members-tab">
            <h3>Family Members ({members.length})</h3>
            <div className="members-list">
              {members.length === 0 ? (
                <div className="empty-state">
                  <Users size={48} />
                  <p>No members in this family yet.</p>
                </div>
              ) : (
                members.map(member => (
                  <div key={member.id} className="member-card">
                    <div className="member-info">
                      <div className="member-avatar">
                        {member.first_name?.charAt(0)}{member.last_name?.charAt(0)}
                      </div>
                      <div className="member-details">
                        <h4>{member.first_name} {member.last_name}</h4>
                        {member.phone_number && (
                          <p className="phone-number">📞 {member.phone_number}</p>
                        )}
                        <p className="joined-date">Joined {formatDate(member.joined_at)}</p>
                      </div>
                    </div>
                    
                    <div className="member-stats">
                      <div className="stat">
                        <BookOpen size={16} />
                        <span>{member.weekly_readings || 0} readings this week</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'details' && (
          <div className="details-tab">
            <div className="card">
              <h3>Description</h3>
              <p>{group.description || 'No description provided.'}</p>
            </div>
            
            {group.group_type === 'family' && (
              <div className="card">
                <h3>Family Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Section</label>
                    <p>{group.section}</p>
                  </div>
                  <div className="info-item">
                    <label>Stream</label>
                    <p>{group.stream}</p>
                  </div>
                  <div className="info-item">
                    <label>Meeting Location</label>
                    <p>{group.meeting_location || 'Mulu Wongel Church'}</p>
                  </div>
                  <div className="info-item">
                    <label>Max Members</label>
                    <p>{group.max_members || 10}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupDetails;
