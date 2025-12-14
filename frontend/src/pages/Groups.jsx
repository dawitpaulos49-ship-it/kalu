import { useState, useEffect } from 'react';
import { Users, Plus, Mail, Crown, Calendar, TrendingUp, X } from 'lucide-react';
import { groupAPI } from '../services/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import './Groups.css';

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showAddMemberForm, setShowAddMemberForm] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    group_type: 'family',
    section: '',
    stream: '',
    meeting_location: 'Mulu Wongel Church',
    max_members: 10
  });
  const [memberEmail, setMemberEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const response = await groupAPI.getMy();
      setGroups(response.data.groups || []);
    } catch (error) {
      console.error('Failed to load groups:', error);
      toast.error('Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    
    // Validate required fields for family groups
    if (formData.group_type === 'family') {
      if (!formData.name.trim()) {
        toast.error('Please enter a family name');
        return;
      }
      if (!formData.section.trim()) {
        toast.error('Please enter a section');
        return;
      }
      if (!formData.stream) {
        toast.error('Please select a stream');
        return;
      }
    } else {
      if (!formData.name.trim()) {
        toast.error('Please enter a group name');
        return;
      }
    }

    setSubmitting(true);
    try {
      await groupAPI.create(formData);
      toast.success('Group created successfully! 🎉');
      setFormData({ 
        name: '', 
        description: '', 
        group_type: 'family',
        section: '',
        stream: '',
        meeting_location: 'Mulu Wongel Church',
        max_members: 10
      });
      setShowCreateForm(false);
      loadGroups();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to create group');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMember = async (groupId) => {
    if (!memberEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    setSubmitting(true);
    try {
      const response = await groupAPI.addMember(groupId, { user_email: memberEmail });
      toast.success('Member added successfully! 👥');
      
      // Update the groups list to show the new member count
      setGroups(prevGroups => 
        prevGroups.map(group => 
          group.id === groupId 
            ? { ...group, member_count: response.data.memberCount || group.member_count + 1 } 
            : group
        )
      );
      
      setMemberEmail('');
      setShowAddMemberForm(null);
      loadGroups();
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 'Failed to add member';
      const errorCode = error.response?.data?.error?.code;
      
      if (errorCode === 'GROUP_FULL') {
        toast.warn(`⚠️ ${errorMessage}`);
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setSubmitting(false);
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
      <div className="groups-container">
        <div className="loading">Loading groups...</div>
      </div>
    );
  }

  return (
    <div className="groups-container">
      <div className="groups-header">
        <div>
          <h1>Bible Study Groups</h1>
          <p className="subtitle">Manage your small groups and track reading progress together</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          <Plus size={20} />
          {showCreateForm ? 'Cancel' : 'Create Group'}
        </button>
      </div>

      {showCreateForm && (
        <div className="create-group-form">
          <h2>Create New Group</h2>
          <form onSubmit={handleCreateGroup}>
            <div className="form-group">
              <label htmlFor="group_type">Group Type</label>
              <select
                id="group_type"
                value={formData.group_type}
                onChange={(e) => setFormData({ ...formData, group_type: e.target.value })}
              >
                <option value="family">Family Group</option>
                <option value="church">Church Group</option>
                <option value="study">Study Group</option>
                <option value="accountability">Accountability Group</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="name">{formData.group_type === 'family' ? 'Family Name' : 'Group Name'} *</label>
              <input
                id="name"
                type="text"
                placeholder={formData.group_type === 'family' ? 'e.g., Smith Family' : 'e.g., Bible Study Group'}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            {formData.group_type === 'family' && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="section">Section *</label>
                    <input
                      id="section"
                      type="text"
                      placeholder="e.g., Section A"
                      value={formData.section}
                      onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="stream">Stream *</label>
                    <select
                      id="stream"
                      value={formData.stream}
                      onChange={(e) => setFormData({ ...formData, stream: e.target.value })}
                      required
                    >
                      <option value="">Select Stream</option>
                      <option value="Natural Science">Natural Science</option>
                      <option value="Social Science">Social Science</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="meeting_location">Meeting Location</label>
                  <input
                    id="meeting_location"
                    type="text"
                    placeholder="Meeting location"
                    value={formData.meeting_location}
                    onChange={(e) => setFormData({ ...formData, meeting_location: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="max_members">Maximum Members</label>
                  <input
                    id="max_members"
                    type="number"
                    min="1"
                    max="100"
                    placeholder="Maximum number of members"
                    value={formData.max_members}
                    onChange={(e) => setFormData({ ...formData, max_members: parseInt(e.target.value) || 10 })}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                rows="3"
                placeholder="Brief description of your group..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="btn-submit"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Group'}
            </button>
          </form>
        </div>
      )}

      <div className="groups-list">
        {groups.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <h3>No Groups Yet</h3>
            <p>Create a group to start reading the Bible together</p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.id} className="group-card">
              <div className="group-card-header">
                <div className="group-info">
                  <div className="group-name-row">
                    <h3>{group.name}</h3>
                    {group.is_leader === 1 && (
                      <span className="leader-badge">
                        <Crown size={14} />
                        Leader
                      </span>
                    )}
                  </div>
                  <p className="group-type">{group.group_type === 'family' ? 'Family Group' : group.group_type}</p>
                  {group.group_type === 'family' && (
                    <div className="family-details">
                      <p className="family-section">Section: {group.section}</p>
                      <p className="family-stream">Stream: {group.stream}</p>
                    </div>
                  )}
                </div>
                <div className="group-stats">
                  <div className="stat">
                    <Users size={16} />
                    <span>{group.member_count} / {group.max_members || 10} members</span>
                  </div>
                </div>
              </div>

              {group.description && (
                <p className="group-description">{group.description}</p>
              )}

              {group.group_type === 'family' && (
                <div className="family-location">
                  <p>📍 Meeting at: {group.meeting_location || 'Mulu Wongel Church'}</p>
                </div>
              )}

              <div className="group-meta">
                <div className="meta-item">
                  <Calendar size={14} />
                  <span>Created {formatDate(group.created_at)}</span>
                </div>
                <div className="meta-item">
                  <span>Led by {group.first_name} {group.last_name}</span>
                </div>
              </div>

              <div className="group-actions">
                <button
                  className="btn-secondary"
                  onClick={() => navigate(`/groups/${group.id}`)}
                >
                  <TrendingUp size={16} />
                  View Progress
                </button>
                
                {group.is_leader === 1 && (
                  <>
                    {showAddMemberForm === group.id ? (
                      <div className="add-member-inline">
                        <input
                          type="email"
                          placeholder="Member email"
                          value={memberEmail}
                          onChange={(e) => setMemberEmail(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleAddMember(group.id);
                            }
                          }}
                        />
                        <button
                          onClick={() => handleAddMember(group.id)}
                          disabled={submitting}
                          className="btn-add"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => {
                            setShowAddMemberForm(null);
                            setMemberEmail('');
                          }}
                          className="btn-cancel"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn-secondary"
                        onClick={() => setShowAddMemberForm(group.id)}
                      >
                        <Mail size={16} />
                        Add Member
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Groups;
