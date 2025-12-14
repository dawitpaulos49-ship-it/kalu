import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, Circle, TrendingUp } from 'lucide-react';
import { progressAPI, planAPI } from '../services/api';
import { format } from 'date-fns';
import './Progress.css';

const Progress = () => {
  const { planId } = useParams();
  const [progress, setProgress] = useState([]);
  const [stats, setStats] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (planId) {
      loadProgress();
    } else {
      loadEnrolledPlans();
    }
  }, [planId]);

  const loadEnrolledPlans = async () => {
    try {
      const response = await planAPI.getEnrolled();
      const plans = response.data.plans || [];
      if (plans.length > 0) {
        const activePlan = plans.find(p => p.is_active) || plans[0];
        loadProgressForPlan(activePlan.id);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadProgress = () => {
    loadProgressForPlan(planId);
  };

  const loadProgressForPlan = async (id) => {
    try {
      const [progressRes, planRes] = await Promise.all([
        progressAPI.getPlanProgress(id),
        planAPI.getById(id)
      ]);
      setProgress(progressRes.data.progress || []);
      setStats(progressRes.data.stats);
      setPlan(planRes.data.plan);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <h1 className="page-title">Reading Progress</h1>

      {plan && (
        <div className="card">
          <h2>{plan.name}</h2>
          <p>{plan.description}</p>
        </div>
      )}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#C6F6D5' }}>
              <CheckCircle color="#48BB78" />
            </div>
            <div className="stat-content">
              <h3>{stats.completedDays}</h3>
              <p>Days Completed</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#FED7E2' }}>
              <Circle color="#E53E3E" />
            </div>
            <div className="stat-content">
              <h3>{stats.totalDays - stats.completedDays}</h3>
              <p>Days Remaining</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#EBF8FF' }}>
              <TrendingUp color="#3182CE" />
            </div>
            <div className="stat-content">
              <h3>{stats.percentage}%</h3>
              <p>Progress</p>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h3>Daily Progress</h3>
        <div className="progress-list">
          {progress.map((item, index) => (
            <div
              key={index}
              className={`progress-item ${item.completed ? 'completed' : ''}`}
            >
              <div className="progress-icon">
                {item.completed ? (
                  <CheckCircle size={24} color="#48BB78" />
                ) : (
                  <Circle size={24} color="#CBD5E0" />
                )}
              </div>
              <div className="progress-info">
                <strong>Day {item.day_number}</strong>
                <span>
                  {item.book} {item.chapter_start}
                  {item.chapter_end !== item.chapter_start && `-${item.chapter_end}`}
                </span>
              </div>
              {item.completed && item.completion_date && (
                <div className="progress-date">
                  {format(new Date(item.completion_date), 'MMM dd, yyyy')}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Progress;
