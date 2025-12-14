import { useState, useEffect } from 'react';
import { User, Mail, Calendar, Award, Target, Flame, Edit3, Save, Camera, Shield } from 'lucide-react';
import { userAPI } from '../services/api';
import './Profile.css';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    avatar_url: ''
  });
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    loadProfile();
    loadHistory();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      setUser(response.data.user);
      setStats(response.data.stats);
      setFormData({
        first_name: response.data.user.first_name || '',
        last_name: response.data.user.last_name || '',
        avatar_url: response.data.user.avatar_url || ''
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await userAPI.getHistory();
      setHistory(response.data.history || []);
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await userAPI.updateProfile(formData);
      setEditing(false);
      loadProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getRoleBadge = (role) => {
    const roleStyles = {
      admin: { bg: '#fee2e2', color: '#dc2626', text: 'Administrator' },
      mentor: { bg: '#fef3c7', color: '#d97706', text: 'Mentor' },
      member: { bg: '#dbeafe', color: '#2563eb', text: 'Member' }
    };
    
    const style = roleStyles[role] || roleStyles.member;
    return (
      <span className="role-badge" style={{ backgroundColor: style.bg, color: style.color }}>
        <Shield size={14} />
        {style.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="container profile">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container profile">
      <div className="profile-header">
        <div className="avatar-section">
          <div className="avatar">
            {formData.avatar_url ? (
              <img src={formData.avatar_url} alt="Profile" />
            ) : (
              <div className="avatar-placeholder">
                <User size={32} />
              </div>
            )}
            <div className="camera-overlay">
              <Camera size={16} />
            </div>
          </div>
          <div className="user-info">
            <h1>{user.first_name} {user.last_name}</h1>
            <p className="user-email">
              <Mail size={16} />
              {user.email}
            </p>
            <div className="user-role">
              {getRoleBadge(user.role)}
            </div>
            <p className="join-date">
              <Calendar size={16} />
              Joined {formatDate(user.created_at)}
            </p>
          </div>
        </div>
        
        <button 
          className="btn-primary"
          onClick={() => setEditing(!editing)}
        >
          <Edit3 size={16} />
          {editing ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon completed">
            <Target size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.completed_readings || 0}</h3>
            <p>Completed Readings</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon streak">
            <Flame size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.current_streak || 0}</h3>
            <p>Current Streak</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon longest-streak">
            <Award size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.longest_streak || 0}</h3>
            <p>Longest Streak</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon badges">
            <Award size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.total_badges || 0}</h3>
            <p>Badges Earned</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Profile Details
        </button>
        <button 
          className={`tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Reading History
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'profile' && (
          <div className="profile-details">
            {editing ? (
              <div className="edit-profile-form">
                <h3>Edit Profile</h3>
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="first_name">First Name</label>
                    <input
                      type="text"
                      id="first_name"
                      value={formData.first_name}
                      onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                      placeholder="First name"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="last_name">Last Name</label>
                    <input
                      type="text"
                      id="last_name"
                      value={formData.last_name}
                      onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                      placeholder="Last name"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="avatar_url">Avatar URL</label>
                    <input
                      type="url"
                      id="avatar_url"
                      value={formData.avatar_url}
                      onChange={(e) => setFormData({...formData, avatar_url: e.target.value})}
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </div>
                  
                  <div className="form-actions">
                    <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      <Save size={16} />
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="profile-view">
                <div className="profile-field">
                  <label>Full Name</label>
                  <p>{user.first_name} {user.last_name}</p>
                </div>
                
                <div className="profile-field">
                  <label>Email</label>
                  <p>{user.email}</p>
                </div>
                
                <div className="profile-field">
                  <label>Role</label>
                  <p>{getRoleBadge(user.role)}</p>
                </div>
                
                <div className="profile-field">
                  <label>Member Since</label>
                  <p>{formatDate(user.created_at)}</p>
                </div>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'history' && (
          <div className="reading-history">
            <h3>Recent Reading Activity</h3>
            {history.length === 0 ? (
              <div className="empty-state">
                <Target size={48} />
                <h4>No reading history yet</h4>
                <p>Start reading to build your history</p>
              </div>
            ) : (
              <div className="history-list">
                {history.map((entry) => (
                  <div key={entry.id} className="history-item">
                    <div className="history-content">
                      <h4>{entry.book} {entry.chapter_start}{entry.chapter_end && entry.chapter_end !== entry.chapter_start ? `-${entry.chapter_end}` : ''}</h4>
                      <p className="completion-date">Completed on {formatDate(entry.completion_date)}</p>
                      <div className="history-meta">
                        <span className="duration">{entry.reading_duration_minutes} minutes</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
