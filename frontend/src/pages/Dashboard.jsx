import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, TrendingUp, Award, Flame, Calendar, Users } from 'lucide-react';
import { userAPI, planAPI, badgeAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [enrolledPlans, setEnrolledPlans] = useState([]);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [profileRes, plansRes, streakRes] = await Promise.all([
        userAPI.getProfile(),
        planAPI.getEnrolled(),
        badgeAPI.getStreak()
      ]);

      setProfile(profileRes.data);
      setEnrolledPlans(plansRes.data.plans);
      setStreak(streakRes.data.streak);
      
      // Redirect to family dashboard if user is part of family groups
      const familyGroups = plansRes.data.groups?.filter(group => group.group_type === 'family') || [];
      if (familyGroups.length > 0) {
        navigate('/family');
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  const stats = profile?.stats || {};
  const activePlan = enrolledPlans.find(p => p.is_active);

  return (
    <div className="container dashboard">
      <h1 className="page-title">Dashboard</h1>
      <p className="subtitle">Welcome to your Bible reading dashboard. <Link to="/family">Visit your Family Dashboard</Link> for family-specific features.</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#EBF8FF' }}>
            <BookOpen color="#3182CE" />
          </div>
          <div className="stat-content">
            <h3>{stats.completed_readings || 0}</h3>
            <p>Readings Completed</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#FED7E2' }}>
            <Flame color="#E53E3E" />
          </div>
          <div className="stat-content">
            <h3>{streak?.current_streak || 0}</h3>
            <p>Day Streak</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#FEF5E7' }}>
            <Award color="#ECC94B" />
          </div>
          <div className="stat-content">
            <h3>{stats.total_badges || 0}</h3>
            <p>Badges Earned</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#C6F6D5' }}>
            <TrendingUp color="#48BB78" />
          </div>
          <div className="stat-content">
            <h3>{streak?.longest_streak || 0}</h3>
            <p>Longest Streak</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="main-content">
          {activePlan ? (
            <div className="card">
              <h2>Current Reading Plan</h2>
              <div className="plan-info">
                <h3>{activePlan.name}</h3>
                <p>{activePlan.description}</p>
                <div className="plan-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${(activePlan.completed_days / activePlan.duration_days) * 100}%` }}
                    />
                  </div>
                  <p>{activePlan.completed_days} / {activePlan.duration_days} days completed</p>
                </div>
                <Link to="/today" className="btn btn-primary">
                  <BookOpen size={20} />
                  Today's Reading
                </Link>
              </div>
            </div>
          ) : (
            <div className="card empty-state">
              <Calendar size={48} color="#CBD5E0" />
              <h3>No Active Reading Plan</h3>
              <p>Start your Bible reading journey by enrolling in a plan</p>
              <Link to="/plans" className="btn btn-primary">Browse Reading Plans</Link>
            </div>
          )}

          <div className="card">
            <h2>Quick Actions</h2>
            <div className="quick-actions">
              <Link to="/plans" className="action-btn">
                <BookOpen size={24} />
                <span>Browse Plans</span>
              </Link>
              <Link to="/groups" className="action-btn">
                <Users size={24} />
                <span>My Groups</span>
              </Link>
              <Link to="/notes" className="action-btn">
                <Award size={24} />
                <span>My Notes</span>
              </Link>
              <Link to="/leaderboard" className="action-btn">
                <TrendingUp size={24} />
                <span>Leaderboard</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="sidebar">
          <div className="card">
            <h3>Your Progress</h3>
            <div className="progress-stats">
              <div className="progress-item">
                <span>Total Readings</span>
                <strong>{stats.completed_readings || 0}</strong>
              </div>
              <div className="progress-item">
                <span>Current Streak</span>
                <strong>{streak?.current_streak || 0} days</strong>
              </div>
              <div className="progress-item">
                <span>Badges</span>
                <strong>{stats.total_badges || 0}</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Recent Activity</h3>
            <p className="text-muted">Stay consistent with your reading!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
