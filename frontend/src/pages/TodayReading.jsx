import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle, Clock, Calendar } from 'lucide-react';
import { planAPI, progressAPI } from '../services/api';
import { toast } from 'react-toastify';

const TodayReading = () => {
  const [enrolledPlans, setEnrolledPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [todayReading, setTodayReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [duration, setDuration] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    loadEnrolledPlans();
  }, []);

  useEffect(() => {
    if (selectedPlan) {
      loadTodayReading(selectedPlan);
    }
  }, [selectedPlan]);

  const loadEnrolledPlans = async () => {
    try {
      const response = await planAPI.getEnrolled();
      const plans = response.data.plans || [];
      setEnrolledPlans(plans);
      const activePlan = plans.find(p => p.is_active);
      if (activePlan) {
        setSelectedPlan(activePlan.id);
      }
    } catch (error) {
      toast.error('Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const loadTodayReading = async (planId) => {
    try {
      const response = await progressAPI.getToday(planId);
      setTodayReading(response.data.reading);
    } catch (error) {
      console.error(error);
    }
  };

  const handleComplete = async () => {
    if (!todayReading?.progress_id) {
      toast.error('No reading to complete');
      return;
    }

    setCompleting(true);
    try {
      await progressAPI.complete(todayReading.progress_id, {
        reading_duration_minutes: duration
      });
      toast.success('Reading completed! 🎉');
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      toast.error('Failed to complete reading');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  if (enrolledPlans.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <Calendar size={64} color="#CBD5E0" />
          <h3>No Active Reading Plans</h3>
          <p>Enroll in a reading plan to start tracking your progress</p>
          <button className="btn btn-primary" onClick={() => navigate('/plans')}>
            Browse Reading Plans
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">Today's Reading</h1>

      <div className="card">
        <div className="form-group">
          <label>Select Reading Plan</label>
          <select
            value={selectedPlan || ''}
            onChange={(e) => setSelectedPlan(e.target.value)}
          >
            {enrolledPlans.map(plan => (
              <option key={plan.id} value={plan.id}>
                {plan.name} - Day {plan.current_day}
              </option>
            ))}
          </select>
        </div>
      </div>

      {todayReading ? (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <BookOpen size={32} color="#3182CE" />
            <div>
              <h2 style={{ margin: 0 }}>
                {todayReading.book} {todayReading.chapter_start}
                {todayReading.chapter_end !== todayReading.chapter_start && `-${todayReading.chapter_end}`}
              </h2>
              <p style={{ margin: '4px 0 0', color: '#718096' }}>Day {todayReading.day_number}</p>
            </div>
          </div>

          {todayReading.notes && (
            <div style={{ background: '#F7FAFC', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
              <strong>Notes:</strong> {todayReading.notes}
            </div>
          )}

          {todayReading.completed ? (
            <div className="success-message">
              <CheckCircle size={24} />
              <span>You've already completed this reading!</span>
            </div>
          ) : (
            <div>
              <div className="form-group">
                <label>
                  <Clock size={18} /> Reading Duration (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value) || 10)}
                />
              </div>

              <button
                className="btn btn-success"
                onClick={handleComplete}
                disabled={completing}
                style={{ width: '100%' }}
              >
                {completing ? 'Marking Complete...' : 'Mark as Complete'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="card empty-state">
          <BookOpen size={48} color="#CBD5E0" />
          <h3>No Reading for Today</h3>
          <p>Select a plan or check back later</p>
        </div>
      )}
    </div>
  );
};

export default TodayReading;
