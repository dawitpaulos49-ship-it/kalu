import { useState, useEffect } from 'react';
import { Heart, Plus, Check, User, Calendar, MessageCircle } from 'lucide-react';
import { prayerAPI } from '../services/api';
import { toast } from 'react-toastify';
import './PrayerRequests.css';

const PrayerRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    is_anonymous: false
  });

  useEffect(() => {
    loadPrayerRequests();
  }, []);

  const loadPrayerRequests = async () => {
    try {
      const response = await prayerAPI.getRequests();
      setRequests(response.data.requests || []);
    } catch (error) {
      console.error('Failed to load prayer requests:', error);
      toast.error('Failed to load prayer requests');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      await prayerAPI.create(formData);
      toast.success('Prayer request shared! 🙏');
      setFormData({ title: '', content: '', is_anonymous: false });
      setShowForm(false);
      loadPrayerRequests();
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to create prayer request');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePray = async (requestId) => {
    try {
      await prayerAPI.pray(requestId);
      toast.success('You prayed for this request! 🙏');
      loadPrayerRequests();
    } catch (error) {
      toast.error('Failed to record prayer');
    }
  };

  const handleMarkAnswered = async (requestId) => {
    try {
      await prayerAPI.markAnswered(requestId);
      toast.success('Praise God! Prayer answered! 🎉');
      loadPrayerRequests();
    } catch (error) {
      toast.error('Failed to mark as answered');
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
      <div className="prayer-requests-container">
        <div className="loading">Loading prayer requests...</div>
      </div>
    );
  }

  return (
    <div className="prayer-requests-container">
      <div className="prayer-header">
        <div>
          <h1>Prayer Requests</h1>
          <p className="subtitle">Share your prayer needs and pray for others</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={20} />
          {showForm ? 'Cancel' : 'New Request'}
        </button>
      </div>

      {showForm && (
        <div className="prayer-form-card">
          <h2>Share a Prayer Request</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                type="text"
                placeholder="Brief description of your prayer need"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="content">Prayer Request *</label>
              <textarea
                id="content"
                rows="5"
                placeholder="Share more details about your prayer request..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
              />
            </div>

            <div className="form-group-checkbox">
              <input
                id="anonymous"
                type="checkbox"
                checked={formData.is_anonymous}
                onChange={(e) => setFormData({ ...formData, is_anonymous: e.target.checked })}
              />
              <label htmlFor="anonymous">Post anonymously</label>
            </div>

            <button
              type="submit"
              className="btn-submit"
              disabled={submitting}
            >
              {submitting ? 'Sharing...' : 'Share Prayer Request'}
            </button>
          </form>
        </div>
      )}

      <div className="prayer-requests-list">
        {requests.length === 0 ? (
          <div className="empty-state">
            <Heart size={48} />
            <h3>No Prayer Requests Yet</h3>
            <p>Be the first to share a prayer request</p>
          </div>
        ) : (
          requests.map((request) => (
            <div
              key={request.id}
              className={`prayer-card ${request.is_answered ? 'answered' : ''}`}
            >
              {request.is_answered && (
                <div className="answered-badge">
                  <Check size={16} />
                  Answered
                </div>
              )}

              <div className="prayer-card-header">
                <div className="prayer-author">
                  <User size={20} />
                  <span>
                    {request.is_anonymous
                      ? 'Anonymous'
                      : `${request.first_name} ${request.last_name}`}
                  </span>
                </div>
                <div className="prayer-date">
                  <Calendar size={16} />
                  {formatDate(request.created_at)}
                </div>
              </div>

              <h3 className="prayer-title">{request.title}</h3>
              <p className="prayer-content">{request.content}</p>

              <div className="prayer-card-footer">
                <div className="prayer-stats">
                  <Heart size={16} />
                  <span>{request.prayer_count || 0} prayers</span>
                </div>

                <div className="prayer-actions">
                  {!request.is_answered && (
                    <button
                      className="btn-pray"
                      onClick={() => handlePray(request.id)}
                    >
                      <Heart size={16} />
                      Pray
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PrayerRequests;
