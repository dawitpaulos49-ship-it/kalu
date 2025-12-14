import { useState, useEffect } from 'react';
import { Trophy, Medal, Star, Flame, BookOpen, Award } from 'lucide-react';
import { badgeAPI } from '../services/api';
import './Leaderboard.css';

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState('readers');
  const [readers, setReaders] = useState([]);
  const [badgeEarners, setBadgeEarners] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timePeriod, setTimePeriod] = useState('all_time');

  useEffect(() => {
    loadLeaderboardData();
  }, [timePeriod]);

  const loadLeaderboardData = async () => {
    try {
      setLoading(true);
      
      // Get leaderboard data
      const leaderboardResponse = await badgeAPI.getLeaderboard({ params: { period: timePeriod } });
      setReaders(leaderboardResponse.data.leaderboard || []);
      
      // Get badge earners data
      setBadgeEarners(leaderboardResponse.data.badge_earners || []);
      
      // Get badges data
      const badgesResponse = await badgeAPI.getAll();
      setBadges(badgesResponse.data.badges || []);
    } catch (error) {
      console.error('Error loading leaderboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return <Medal className="gold" size={24} />;
      case 2: return <Medal className="silver" size={24} />;
      case 3: return <Medal className="bronze" size={24} />;
      default: return <span className="rank-number">{rank}</span>;
    }
  };

  const getUserAvatar = (user) => {
    if (user.avatar_url) {
      return <img src={user.avatar_url} alt={`${user.first_name} ${user.last_name}`} className="user-avatar" />;
    }
    return (
      <div className="user-avatar-placeholder">
        {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
      </div>
    );
  };

  const getTimePeriodLabel = (period) => {
    switch (period) {
      case 'daily': return 'Today';
      case 'weekly': return 'This Week';
      case 'monthly': return 'This Month';
      case 'all_time': return 'All Time';
      default: return 'All Time';
    }
  };

  if (loading) {
    return (
      <div className="container leaderboard">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container leaderboard">
      <div className="leaderboard-header">
        <div className="header-content">
          <Trophy size={32} className="trophy-icon" />
          <div>
            <h1>Leaderboard</h1>
            <p className="subtitle">See top readers and badge earners</p>
          </div>
        </div>
        
        <div className="time-filter">
          <select 
            value={timePeriod} 
            onChange={(e) => setTimePeriod(e.target.value)}
            className="time-period-select"
          >
            <option value="daily">Today</option>
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
            <option value="all_time">All Time</option>
          </select>
        </div>
      </div>

      <div className="tabs">
        <button 
          className={`tab-button ${activeTab === 'readers' ? 'active' : ''}`}
          onClick={() => setActiveTab('readers')}
        >
          <BookOpen size={20} />
          Top Readers
        </button>
        <button 
          className={`tab-button ${activeTab === 'badges' ? 'active' : ''}`}
          onClick={() => setActiveTab('badges')}
        >
          <Award size={20} />
          Badge Earners
        </button>
      </div>

      {activeTab === 'readers' && (
        <div className="leaderboard-section">
          <h2>Top Readers - {getTimePeriodLabel(timePeriod)}</h2>
          
          {readers.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={48} />
              <h3>No readers found</h3>
              <p>Start reading to appear on the leaderboard!</p>
            </div>
          ) : (
            <div className="leaderboard-list">
              {readers.map((reader, index) => (
                <div key={reader.id} className="leaderboard-item">
                  <div className="rank">
                    {getRankIcon(reader.rank)}
                  </div>
                  
                  <div className="user-info">
                    {getUserAvatar(reader)}
                    <div className="user-details">
                      <div className="user-name">
                        {reader.first_name} {reader.last_name}
                      </div>
                      <div className="user-stats">
                        <span className="stat">
                          <Star size={16} />
                          {reader.score} readings
                        </span>
                        {reader.current_streak > 0 && (
                          <span className="stat streak">
                            <Flame size={16} />
                            {reader.current_streak} day streak
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="score">
                    {reader.score}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'badges' && (
        <div className="leaderboard-section">
          <h2>Top Badge Earners</h2>
          
          {badgeEarners.length === 0 ? (
            <div className="empty-state">
              <Award size={48} />
              <h3>No badge earners found</h3>
              <p>Earn badges by completing readings and maintaining streaks!</p>
            </div>
          ) : (
            <div className="leaderboard-list">
              {badgeEarners.map((earner, index) => (
                <div key={earner.user_id} className="leaderboard-item">
                  <div className="rank">
                    {getRankIcon(index + 1)}
                  </div>
                  
                  <div className="user-info">
                    {getUserAvatar(earner)}
                    <div className="user-details">
                      <div className="user-name">
                        {earner.first_name} {earner.last_name}
                      </div>
                      <div className="user-stats">
                        <span className="stat">
                          <Award size={16} />
                          {earner.badge_count} badges
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="score">
                    {earner.badge_count}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="badges-overview">
            <h3>Available Badges</h3>
            <div className="badges-grid">
              {badges.map(badge => (
                <div key={badge.id} className="badge-card">
                  <div className="badge-icon">
                    <Award size={24} />
                  </div>
                  <div className="badge-info">
                    <h4>{badge.name}</h4>
                    <p>{badge.description}</p>
                    <span className="badge-type {badge.badge_type}">
                      {badge.badge_type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
