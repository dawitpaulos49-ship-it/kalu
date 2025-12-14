import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { planAPI } from '../services/api';
import { toast } from 'react-toastify';
import { Plus, X, Book, HelpCircle, CheckCircle, ChevronDown } from 'lucide-react';
import './CreatePlan.css';

const CreatePlan = () => {
  const [planData, setPlanData] = useState({
    name: '',
    description: '',
    plan_type: 'custom'
  });
  
  const [weeks, setWeeks] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDaySelector, setShowDaySelector] = useState(false);
  const navigate = useNavigate();

  // Handle manual week addition
  const addWeek = () => {
    const newWeek = {
      id: weeks.length + 1,
      days: Array(7).fill(null).map((_, index) => ({
        book: '',
        chapter_start: 1,
        chapter_end: 1,
        verse_start: null,
        verse_end: null,
        notes: '',
        questions: '',
        completed: false
      })),
      completed: false
    };
    setWeeks([...weeks, newWeek]);
  };

  // Add week with selected days only
  const addWeekWithSelectedDays = (selectedDays) => {
    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }

    const newDays = Array(7).fill(null).map((_, index) => {
      if (selectedDays.includes(index)) {
        return {
          book: '',
          chapter_start: 1,
          chapter_end: 1,
          verse_start: null,
          verse_end: null,
          notes: '',
          questions: '',
          completed: false
        };
      }
      return null;
    });

    const newWeek = {
      id: weeks.length + 1,
      days: newDays,
      completed: false
    };
    
    setWeeks([...weeks, newWeek]);
    setShowDaySelector(false);
  };

  // Handle day change within a week
  const handleDayChange = (weekIndex, dayIndex, field, value) => {
    const newWeeks = [...weeks];
    if (newWeeks[weekIndex].days[dayIndex]) {
      newWeeks[weekIndex].days[dayIndex][field] = value;
      setWeeks(newWeeks);
    }
  };

  // Toggle day completion status
  const toggleDayCompletion = (weekIndex, dayIndex) => {
    const newWeeks = [...weeks];
    if (newWeeks[weekIndex].days[dayIndex]) {
      newWeeks[weekIndex].days[dayIndex].completed = !newWeeks[weekIndex].days[dayIndex].completed;
      setWeeks(newWeeks);
    }
  };

  // Toggle week completion status
  const toggleWeekCompletion = (weekIndex) => {
    const newWeeks = [...weeks];
    newWeeks[weekIndex].completed = !newWeeks[weekIndex].completed;
    // If marking week as complete, mark all days as complete
    if (newWeeks[weekIndex].completed) {
      newWeeks[weekIndex].days = newWeeks[weekIndex].days.map(day => 
        day ? {...day, completed: true} : day
      );
    }
    setWeeks(newWeeks);
  };

  // Remove a week
  const removeWeek = (weekIndex) => {
    setWeeks(weeks.filter((_, i) => i !== weekIndex));
  };

  // Get flattened days for submission (excluding null days)
  const getFlattenedDays = () => {
    return weeks.flatMap(week => 
      week.days.filter(day => day !== null)
    );
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!planData.name) {
      toast.error('Please enter a plan name');
      return;
    }
    
    const flattenedDays = getFlattenedDays();
    if (flattenedDays.length === 0) {
      toast.error('Please add at least one week with days');
      return;
    }
    
    // Validate that all required fields are filled
    for (let i = 0; i < flattenedDays.length; i++) {
      const day = flattenedDays[i];
      if (!day.book) {
        toast.error(`Please enter a book name for day ${i + 1}`);
        return;
      }
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await planAPI.createCustom({
        ...planData,
        days: flattenedDays
      });
      
      toast.success('Custom plan created successfully!');
      navigate('/plans');
    } catch (error) {
      console.error('Create plan error:', error);
      toast.error('Failed to create plan: ' + (error.response?.data?.error?.message || 'Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get day name for display
  const getDayName = (dayIndex) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayIndex];
  };

  // Day selector component
  const DaySelector = () => {
    const [selectedDays, setSelectedDays] = useState([]);

    const toggleDaySelection = (dayIndex) => {
      if (selectedDays.includes(dayIndex)) {
        setSelectedDays(selectedDays.filter(day => day !== dayIndex));
      } else {
        setSelectedDays([...selectedDays, dayIndex]);
      }
    };

    return (
      <div className="day-selector-dropdown">
        <div className="day-selector-content">
          <h4>Select Days for New Week</h4>
          <div className="days-selection-grid">
            {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => (
              <div 
                key={index}
                className={`day-option ${selectedDays.includes(index) ? 'selected' : ''}`}
                onClick={() => toggleDaySelection(index)}
              >
                {day}
              </div>
            ))}
          </div>
          <div className="day-selector-actions">
            <button 
              className="btn btn-outline"
              onClick={() => setShowDaySelector(false)}
            >
              Cancel
            </button>
            <button 
              className="btn btn-primary"
              onClick={() => addWeekWithSelectedDays(selectedDays)}
            >
              Add Week
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Create Custom Weekly Reading Plan</h1>
        <p className="page-subtitle">Create your own personalized Bible reading plan with weekly format</p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="card">
          <h2>Plan Information</h2>
          
          <div className="form-group">
            <label htmlFor="name">Plan Name *</label>
            <input
              type="text"
              id="name"
              value={planData.name}
              onChange={(e) => setPlanData({...planData, name: e.target.value})}
              placeholder="e.g., Summer Bible Reading Challenge"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={planData.description}
              onChange={(e) => setPlanData({...planData, description: e.target.value})}
              placeholder="Describe your reading plan..."
              rows="3"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="plan_type">Plan Type</label>
            <select
              id="plan_type"
              value={planData.plan_type}
              onChange={(e) => setPlanData({...planData, plan_type: e.target.value})}
            >
              <option value="custom">Custom</option>
              <option value="annual">Annual</option>
              <option value="chronological">Chronological</option>
              <option value="topical">Topical</option>
              <option value="seasonal">Seasonal</option>
            </select>
          </div>
        </div>
        
        <div className="card">
          <div className="section-header">
            <h2>
              Weekly Reading Schedule
            </h2>
            <p>Add your weekly reading assignments with Book, Notes, and Questions</p>
          </div>
          
          {/* Manual Entry Section */}
          <div className="section-header">
            <h3>Manual Weekly Entry</h3>
            <div className="add-week-dropdown">
              <button
                type="button"
                className="btn btn-secondary dropdown-toggle"
                onClick={() => setShowDaySelector(!showDaySelector)}
              >
                <Plus size={16} />
                Add Week
                <ChevronDown size={16} />
              </button>
              
              {showDaySelector && <DaySelector />}
            </div>
          </div>
          
          {weeks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state">
                <h3>No weeks added</h3>
                <p>Add weeks manually to create your reading plan</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={addWeek}
                >
                  <Plus size={16} />
                  Add First Week
                </button>
              </div>
            </div>
          ) : (
            <div className="weeks-list">
              {weeks.map((week, weekIndex) => (
                <div key={week.id} className="week-item card">
                  <div className="week-header">
                    <div className="week-title">
                      <h4>Week {weekIndex + 1}</h4>
                      <button
                        type="button"
                        className={`btn btn-icon mark-complete ${week.completed ? 'completed' : ''}`}
                        onClick={() => toggleWeekCompletion(weekIndex)}
                        title={week.completed ? "Mark as unread" : "Mark as read"}
                      >
                        <CheckCircle size={20} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-icon btn-danger"
                      onClick={() => removeWeek(weekIndex)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  
                  <div className="days-grid">
                    {week.days.map((day, dayIndex) => (
                      day ? (
                        <div key={dayIndex} className="day-card">
                          <div className="day-header">
                            <h5>{getDayName(dayIndex)}</h5>
                            <button
                              type="button"
                              className={`btn btn-icon mark-complete ${day.completed ? 'completed' : ''}`}
                              onClick={() => toggleDayCompletion(weekIndex, dayIndex)}
                              title={day.completed ? "Mark as unread" : "Mark as read"}
                            >
                              <CheckCircle size={16} />
                            </button>
                          </div>
                          
                          <div className="form-group">
                            <label><Book size={16} /> Book *</label>
                            <input
                              type="text"
                              value={day.book}
                              onChange={(e) => handleDayChange(weekIndex, dayIndex, 'book', e.target.value)}
                              placeholder="e.g., Genesis"
                              required
                            />
                          </div>
                          
                          <div className="form-group">
                            <label>Notes</label>
                            <input
                              type="text"
                              value={day.notes}
                              onChange={(e) => handleDayChange(weekIndex, dayIndex, 'notes', e.target.value)}
                              placeholder="Add notes or context"
                            />
                          </div>
                          
                          <div className="form-group">
                            <label><HelpCircle size={16} /> Reflection Questions</label>
                            <textarea
                              value={day.questions}
                              onChange={(e) => handleDayChange(weekIndex, dayIndex, 'questions', e.target.value)}
                              placeholder="Add reflection questions..."
                              rows="2"
                            />
                          </div>
                        </div>
                      ) : null
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/plans')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting || weeks.length === 0}
          >
            {isSubmitting ? 'Creating Plan...' : 'Create Plan'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePlan;