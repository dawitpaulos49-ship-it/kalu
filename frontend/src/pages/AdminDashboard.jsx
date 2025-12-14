import { useEffect, useState } from 'react';
import { Users, Shield, User, UserCheck, UsersIcon, UserPlus, UserMinus } from 'lucide-react';
import { userAPI, mentorAPI, groupAPI } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [showMentorAssignment, setShowMentorAssignment] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [mentors, setMentors] = useState([]);
  const [assigningMentor, setAssigningMentor] = useState(false);
  const [removingMentor, setRemovingMentor] = useState(false);

  useEffect(() => {
    loadUsers();
    loadGroups();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadGroups = async () => {
    try {
      const response = await groupAPI.getMy();
      const familyGroups = response.data.groups.filter(group => group.group_type === 'family');
      setGroups(familyGroups);
      
      // Load mentors for each family group
      const mentorsData = {};
      for (const group of familyGroups) {
        try {
          const mentorsResponse = await mentorAPI.getGroupMentors(group.id);
          mentorsData[group.id] = mentorsResponse.data.mentors;
        } catch (error) {
          console.error(`Error loading mentors for group ${group.id}:`, error);
        }
      }
      setMentors(mentorsData);
    } catch (error) {
      console.error('Error loading groups:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await userAPI.updateUserRole(userId, { role });
      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role } : user
      ));
      setEditingUserId(null);
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Failed to update user role');
    }
  };

  const handleAssignMentor = async (groupId, userId) => {
    if (!userId) return;
    
    setAssigningMentor(true);
    try {
      const response = await mentorAPI.assignMentor(groupId, userId);
      
      // Update local state
      const updatedMentors = [...(mentors[groupId] || []), response.data.mentor];
      setMentors({
        ...mentors,
        [groupId]: updatedMentors
      });
      
      // Reset selection
      setSelectedGroupId(null);
      
      alert(`Mentor assigned successfully! Status: ${response.data.status}`);
    } catch (error) {
      console.error('Error assigning mentor:', error);
      alert('Failed to assign mentor: ' + (error.response?.data?.error?.message || error.message));
    } finally {
      setAssigningMentor(false);
    }
  };

  const handleRemoveMentor = async (groupId, userId) => {
    setRemovingMentor(true);
    try {
      await mentorAPI.removeMentor(groupId, userId);
      
      // Update local state
      const updatedMentors = (mentors[groupId] || []).filter(mentor => mentor.id !== userId);
      setMentors({
        ...mentors,
        [groupId]: updatedMentors
      });
      
      alert('Mentor removed successfully!');
    } catch (error) {
      console.error('Error removing mentor:', error);
      alert('Failed to remove mentor: ' + (error.response?.data?.error?.message || error.message));
    } finally {
      setRemovingMentor(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p className="subtitle">Manage user roles and permissions</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>{users.length}</h3>
            <p>Total Users</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <Shield size={24} />
          </div>
          <div className="stat-content">
            <h3>{users.filter(u => u.role === 'admin').length}</h3>
            <p>Administrators</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <UserCheck size={24} />
          </div>
          <div className="stat-content">
            <h3>{users.filter(u => u.role === 'mentor').length}</h3>
            <p>Mentors</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <User size={24} />
          </div>
          <div className="stat-content">
            <h3>{users.filter(u => u.role === 'member').length}</h3>
            <p>Members</p>
          </div>
        </div>
      </div>

      <div className="users-table">
        <div className="table-header">
          <h2>User Management</h2>
          <button 
            className="btn-primary"
            onClick={() => setShowMentorAssignment(!showMentorAssignment)}
          >
            <UsersIcon size={16} />
            {showMentorAssignment ? 'Hide Mentor Assignment' : 'Manage Family Mentors'}
          </button>
        </div>
        
        {showMentorAssignment && (
          <div className="mentor-assignment-section">
            <h3>Family Mentor Assignment</h3>
            <p>Assign mentors to family groups to ensure each family has 1-2 mentors.</p>
            
            <div className="family-groups-list">
              {groups.length === 0 ? (
                <p>No family groups available.</p>
              ) : (
                groups.map(group => (
                  <div key={group.id} className="family-group-card">
                    <div className="group-header">
                      <h4>{group.name}</h4>
                      <span className="group-members-count">
                        {group.member_count || 0} members
                      </span>
                    </div>
                    
                    <div className="mentors-section">
                      <div className="mentors-header">
                        <h5>Mentors ({(mentors[group.id] || []).length}/2)</h5>
                        <span className="mentors-status">
                          {(mentors[group.id] || []).length === 0 && 'Needs mentors'}
                          {(mentors[group.id] || []).length === 1 && 'Single mentor (OK)'}
                          {(mentors[group.id] || []).length === 2 && 'Balanced pair'}
                        </span>
                      </div>
                      
                      <div className="mentors-list">
                        {(mentors[group.id] || []).map(mentor => (
                          <div key={mentor.id} className="mentor-item">
                            <div className="mentor-info">
                              <div className="mentor-avatar">
                                {mentor.first_name?.charAt(0)}{mentor.last_name?.charAt(0)}
                              </div>
                              <div>
                                <div className="mentor-name">
                                  {mentor.first_name} {mentor.last_name}
                                </div>
                                <div className="mentor-role">
                                  {mentor.role} • {mentor.gender}
                                </div>
                              </div>
                            </div>
                            <button 
                              className="btn-remove-mentor"
                              onClick={() => handleRemoveMentor(group.id, mentor.id)}
                              disabled={removingMentor}
                            >
                              <UserMinus size={16} />
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                      
                      {(mentors[group.id] || []).length < 2 && (
                        <div className="assign-mentor-form">
                          <select 
                            className="mentor-select"
                            onChange={(e) => setSelectedGroupId({groupId: group.id, userId: e.target.value})}
                            value={selectedGroupId?.userId || ''}
                          >
                            <option value="">Select a mentor...</option>
                            {users
                              .filter(user => user.role === 'mentor' || user.role === 'admin')
                              .filter(mentor => !mentors[group.id]?.some(m => m.id === mentor.id))
                              .map(mentor => (
                                <option key={mentor.id} value={mentor.id}>
                                  {mentor.first_name} {mentor.last_name} ({mentor.role})
                                </option>
                              ))
                            }
                          </select>
                          <button 
                            className="btn-assign-mentor"
                            onClick={() => handleAssignMentor(group.id, selectedGroupId?.userId)}
                            disabled={!selectedGroupId?.userId || assigningMentor}
                          >
                            <UserPlus size={16} />
                            Assign Mentor
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="user-info">
                      <div className="user-avatar">
                        {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
                      </div>
                      <div>
                        <div className="user-name">{user.first_name} {user.last_name}</div>
                        <div className="user-id">ID: {user.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    {editingUserId === user.id ? (
                      <div className="role-edit">
                        <select 
                          value={newRole} 
                          onChange={(e) => setNewRole(e.target.value)}
                          className="role-select"
                        >
                          <option value="admin">Admin</option>
                          <option value="mentor">Mentor</option>
                          <option value="member">Member</option>
                        </select>
                        <button 
                          className="btn-save"
                          onClick={() => handleRoleChange(user.id, newRole)}
                        >
                          Save
                        </button>
                        <button 
                          className="btn-cancel"
                          onClick={() => setEditingUserId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className={`role-badge role-${user.role}`}>
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>{formatDate(user.created_at)}</td>
                  <td>
                    {editingUserId !== user.id && (
                      <button 
                        className="btn-edit"
                        onClick={() => {
                          setEditingUserId(user.id);
                          setNewRole(user.role);
                        }}
                      >
                        Edit Role
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;