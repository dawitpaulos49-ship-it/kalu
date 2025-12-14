import { useState, useEffect } from 'react';
import { BarChart3, Users, BookOpen, TrendingUp, Target, Clock, Download, Filter, Calendar } from 'lucide-react';
import { analyticsAPI } from '../services/api';
import './LeaderDashboard.css';

const LeaderDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');
  const [groupId, setGroupId] = useState('');
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    loadDashboardData();
    loadGroups();
  }, [period, groupId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (period) params.period = period;
      if (groupId) params.group_id = groupId;
      
      const response = await analyticsAPI.getDashboard(params);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadGroups = async () => {
    try {
      // This would come from groupAPI in a real implementation
      // For now, we'll simulate with mock data
      setGroups([
        { id: 1, name: 'Smith Family' },
        { id: 2, name: 'Johnson Family' },
        { id: 3, name: 'Williams Study Group' }
      ]);
    } catch (error) {
      console.error('Error loading groups:', error);
    }
  };

  const exportReport = async () => {
    try {
      // In a real implementation, this would trigger a file download
      alert('Report exported successfully!');
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="container leader-dashboard">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container leader-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <BarChart3 size={32} className="chart-icon" />
          <div>
            <h1>Leader Dashboard</h1>
            <p className="subtitle">View analytics and group engagement</p>
          </div>
        </div>
        
        <div className="dashboard-controls">
          <div className="control-group">
            <Filter size={20} />
            <select 
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
            >
              <option value="">All Groups</option>
              {groups.map(group => (
                <option key={group.id} value={group.id}>{group.name}</option>
              ))}
            </select>
          </div>
          
          <div className="control-group">
            <Calendar size={20} />
            <select 
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
          </div>
          
          <button className="btn-primary" onClick={exportReport}>
            <Download size={16} />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon members">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>{dashboardData?.stats?.total_members || 0}</h3>
            <p>Total Members</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon active">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <h3>{dashboardData?.stats?.active_readers || 0}</h3>
            <p>Active Readers</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon engagement">
            <Target size={24} />
          </div>
          <div className="stat-content">
            <h3>{dashboardData?.stats?.engagement_rate || 0}%</h3>
            <p>Engagement Rate</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon plans">
            <BookOpen size={24} />
          </div>
          <div className="stat-content">
            <h3>{dashboardData?.planStats?.length || 0}</h3>
            <p>Active Plans</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3>Reading Activity Trend</h3>
            <p>Last {period} days</p>
          </div>
          <div className="chart-container">
            {dashboardData?.trend?.length > 0 ? (
              <div className="bar-chart">
                {dashboardData.trend.map((point, index) => (
                  <div key={index} className="bar-container">
                    <div 
                      className="bar"
                      style={{
                        height: `${(point.readings / Math.max(...dashboardData.trend.map(p => p.readings))) * 100}%`
                      }}
                    ></div>
                    <span className="bar-label">{formatDate(point.date)}</span>
                    <span className="bar-value">{point.readings}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="chart-empty">
                <p>No data available</p>
              </div>
            )}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>Top Readers</h3>
            <p>Most active members</p>
          </div>
          <div className="top-readers-list">
            {dashboardData?.topReaders?.length > 0 ? (
              dashboardData.topReaders.map((reader, index) => (
                <div key={reader.id} className="reader-item">
                  <div className="reader-rank">
                    #{index + 1}
                  </div>
                  <div className="reader-info">
                    <div className="reader-avatar">
                      {reader.first_name?.charAt(0)}{reader.last_name?.charAt(0)}
                    </div>
                    <div className="reader-details">
                      <h4>{reader.first_name} {reader.last_name}</h4>
                      <p>{reader.total_readings} readings</p>
                    </div>
                  </div>
                  <div className="reader-streak">
                    <Clock size={16} />
                    {reader.current_streak || 0} day streak
                  </div>
                </div>
              ))
            ) : (
              <div className="chart-empty">
                <p>No readers data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Plan Stats */}
      <div className="plan-stats-section">
        <h3>Reading Plan Performance</h3>
        <div className="plans-grid">
          {dashboardData?.planStats?.length > 0 ? (
            dashboardData.planStats.map((plan, index) => (
              <div key={index} className="plan-card">
                <div className="plan-header">
                  <h4>{plan.name}</h4>
                  <span className="plan-type">{plan.plan_type}</span>
                </div>
                <div className="plan-stats">
                  <div className="stat">
                    <Users size={16} />
                    <div>
                      <p className="stat-value">{plan.enrolled || 0}</p>
                      <p className="stat-label">Members</p>
                    </div>
                  </div>
                  <div className="stat">
                    <Target size={16} />
                    <div>
                      <p className="stat-value">{Math.round(plan.avg_completion) || 0}%</p>
                      <p className="stat-label">Avg Completion</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <BookOpen size={48} />
              <p>No plan data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaderDashboard;
