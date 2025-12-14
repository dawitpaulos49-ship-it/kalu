import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, Users, Clock, Plus, Star, Award, TrendingUp, Zap, Target } from 'lucide-react';
import { planAPI } from '../services/api';
import { toast } from 'react-toastify';
import './ReadingPlans.css';

const ReadingPlans = () => {
  const [plans, setPlans] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const response = await planAPI.getAll();
      setPlans(response.data.plans || []);
    } catch (error) {
      toast.error('Failed to load plans');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (planId) => {
    setEnrolling(planId);
    try {
      const startDate = new Date().toISOString().split('T')[0];
      await planAPI.enroll(planId, { start_date: startDate });
      toast.success('Successfully enrolled in plan! 🎉');
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to enroll');
    } finally {
      setEnrolling(null);
    }
  };

  const filteredPlans = plans.filter(plan => {
    if (filter === 'all') return true;
    return plan.plan_type === filter;
  });

  const getPlanIcon = (planType) => {
    switch (planType) {
      case 'annual': return <Star size={24} />;
      case 'chronological': return <Clock size={24} />;
      case 'topical': return <Target size={24} />;
      case 'custom': return <Zap size={24} />;
      default: return <BookOpen size={24} />;
    }
  };

  const getPlanColor = (planType) => {
    switch (planType) {
      case 'annual': return '#3182CE'; // Blue
      case 'chronological': return '#38A169'; // Green
      case 'topical': return '#D69E2E'; // Yellow
      case 'custom': return '#805AD5'; // Purple
      default: return '#3182CE'; // Blue
    }
  };

  const getPopularPlans = () => {
    return [...plans]
      .sort((a, b) => (b.enrolled_users || 0) - (a.enrolled_users || 0))
      .slice(0, 3);
  };

  if (loading) {
    return (
      <div className="container reading-plans">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading reading plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container reading-plans">
      <div className="page-header">
        <div className="header-content">
          <BookOpen size={40} className="header-icon" />
          <div>
            <h1 className="page-title">Reading & Study Plans</h1>
            <p className="page-subtitle">Choose a plan to begin your Bible reading journey</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/plans/create')}>
          <Plus size={20} />
          Create Custom Plan
        </button>
      </div>

      {/* Popular Plans Section */}
      <div className="section">
        <div className="section-header">
          <h2><TrendingUp size={24} /> Most Popular Plans</h2>
          <p>Join thousands of readers following these plans</p>
        </div>
        
        <div className="popular-plans-grid">
          {getPopularPlans().map(plan => (
            <div key={plan.id} className="popular-plan-card" style={{ borderColor: getPlanColor(plan.plan_type) }}>
              <div className="popular-plan-header">
                <div className="plan-icon" style={{ backgroundColor: getPlanColor(plan.plan_type) + '20', color: getPlanColor(plan.plan_type) }}>
                  {getPlanIcon(plan.plan_type)}
                </div>
                <span className="plan-type-badge" style={{ backgroundColor: getPlanColor(plan.plan_type) }}>
                  {plan.plan_type}
                </span>
              </div>
              <h3>{plan.name}</h3>
              <p className="plan-description">{plan.description}</p>
              
              <div className="popular-plan-stats">
                <div className="stat">
                  <Users size={16} />
                  <span>{plan.enrolled_users || 0} readers</span>
                </div>
                <div className="stat">
                  <Calendar size={16} />
                  <span>{plan.duration_days} days</span>
                </div>
              </div>
              
              <button
                className="btn btn-primary"
                onClick={() => handleEnroll(plan.id)}
                disabled={enrolling === plan.id}
                style={{ backgroundColor: getPlanColor(plan.plan_type) }}
              >
                {enrolling === plan.id ? 'Enrolling...' : 'Start Reading'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* All Plans Section */}
      <div className="section">
        <div className="section-header">
          <h2><BookOpen size={24} /> All Reading Plans</h2>
          <p>Browse all available plans and choose what fits your goals</p>
        </div>
        
        <div className="filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Plans
          </button>
          <button
            className={`filter-btn ${filter === 'annual' ? 'active' : ''}`}
            onClick={() => setFilter('annual')}
          >
            <Star size={16} />
            Annual
          </button>
          <button
            className={`filter-btn ${filter === 'chronological' ? 'active' : ''}`}
            onClick={() => setFilter('chronological')}
          >
            <Clock size={16} />
            Chronological
          </button>
          <button
            className={`filter-btn ${filter === 'topical' ? 'active' : ''}`}
            onClick={() => setFilter('topical')}
          >
            <Target size={16} />
            Topical
          </button>
          <button
            className={`filter-btn ${filter === 'custom' ? 'active' : ''}`}
            onClick={() => setFilter('custom')}
          >
            <Zap size={16} />
            Custom
          </button>
        </div>

        <div className="plans-grid">
          {filteredPlans.map(plan => (
            <div key={plan.id} className="plan-card">
              <div className="plan-header">
                <div className="plan-icon" style={{ backgroundColor: getPlanColor(plan.plan_type) + '20', color: getPlanColor(plan.plan_type) }}>
                  {getPlanIcon(plan.plan_type)}
                </div>
                <span className="plan-type" style={{ backgroundColor: getPlanColor(plan.plan_type) + '20', color: getPlanColor(plan.plan_type) }}>
                  {plan.plan_type}
                </span>
              </div>
              <h3>{plan.name}</h3>
              <p className="plan-description">{plan.description}</p>
              
              <div className="plan-stats">
                <div className="stat">
                  <Calendar size={18} />
                  <span>{plan.duration_days} days</span>
                </div>
                <div className="stat">
                  <Users size={18} />
                  <span>{plan.enrolled_users || 0} enrolled</span>
                </div>
                <div className="stat">
                  <Award size={18} />
                  <span>{plan.completed_users || 0} completed</span>
                </div>
              </div>

              <div className="plan-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => handleEnroll(plan.id)}
                  disabled={enrolling === plan.id}
                  style={{ backgroundColor: getPlanColor(plan.plan_type) }}
                >
                  {enrolling === plan.id ? 'Enrolling...' : 'Enroll Now'}
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => navigate(`/plans/${plan.id}`)}
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredPlans.length === 0 && (
          <div className="empty-state">
            <BookOpen size={64} color="#CBD5E0" />
            <h3>No plans found</h3>
            <p>Try changing the filter or create a custom plan</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/plans/create')}
            >
              <Plus size={20} />
              Create Custom Plan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadingPlans;
