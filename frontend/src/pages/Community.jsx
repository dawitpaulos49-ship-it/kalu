import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Plus, Search, User, Clock, MessageCircle, Pin, Lock } from 'lucide-react';
import { discussionAPI } from '../services/api';
import './Community.css';

const Community = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newTopic, setNewTopic] = useState({
    title: '',
    content: '',
    topic_type: 'general'
  });

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      setLoading(true);
      const response = await discussionAPI.getTopics();
      setTopics(response.data.topics || []);
    } catch (error) {
      console.error('Error loading topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    try {
      await discussionAPI.createTopic(newTopic);
      setNewTopic({ title: '', content: '', topic_type: 'general' });
      setShowCreateForm(false);
      loadTopics(); // Refresh the topics list
    } catch (error) {
      console.error('Error creating topic:', error);
      alert('Failed to create topic');
    }
  };

  const filteredTopics = topics.filter(topic =>
    topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    topic.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getUserAvatar = (topic) => {
    if (topic.avatar_url) {
      return <img src={topic.avatar_url} alt={`${topic.first_name} ${topic.last_name}`} className="user-avatar" />;
    }
    return (
      <div className="user-avatar-placeholder">
        {topic.first_name?.charAt(0)}{topic.last_name?.charAt(0)}
      </div>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="container community">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading community discussions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container community">
      <div className="community-header">
        <div className="header-content">
          <MessageSquare size={32} className="message-icon" />
          <div>
            <h1>Community Discussions</h1>
            <p className="subtitle">Join discussions with other readers</p>
          </div>
        </div>
        
        <button 
          className="btn-primary"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          <Plus size={20} />
          New Topic
        </button>
      </div>

      {showCreateForm && (
        <div className="create-topic-form">
          <h3>Create New Discussion</h3>
          <form onSubmit={handleCreateTopic}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                value={newTopic.title}
                onChange={(e) => setNewTopic({...newTopic, title: e.target.value})}
                placeholder="Enter discussion title"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="content">Content</label>
              <textarea
                id="content"
                value={newTopic.content}
                onChange={(e) => setNewTopic({...newTopic, content: e.target.value})}
                placeholder="Share your thoughts with the community..."
                rows="4"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="topic_type">Topic Type</label>
              <select
                id="topic_type"
                value={newTopic.topic_type}
                onChange={(e) => setNewTopic({...newTopic, topic_type: e.target.value})}
              >
                <option value="general">General Discussion</option>
                <option value="question">Question</option>
                <option value="insight">Insight/Reflection</option>
                <option value="praise">Praise/Testimony</option>
              </select>
            </div>
            
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowCreateForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Create Topic
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search discussions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="topics-list">
        {filteredTopics.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={48} />
            <h3>No discussions yet</h3>
            <p>Be the first to start a conversation!</p>
            <button className="btn-primary" onClick={() => setShowCreateForm(true)}>
              Create First Topic
            </button>
          </div>
        ) : (
          filteredTopics.map(topic => (
            <Link key={topic.id} to={`/community/topics/${topic.id}`} className="topic-card-link">
              <div className="topic-card">
                <div className="topic-header">
                  <div className="topic-icons">
                    {topic.is_pinned && <Pin size={16} className="pinned-icon" />}
                    {topic.is_locked && <Lock size={16} className="locked-icon" />}
                  </div>
                  
                  <div className="topic-type-badge {topic.topic_type}">
                    {topic.topic_type}
                  </div>
                </div>
                
                <div className="topic-content">
                  <h3 className="topic-title">{topic.title}</h3>
                  <p className="topic-excerpt">{topic.content.substring(0, 150)}{topic.content.length > 150 ? '...' : ''}</p>
                </div>
                
                <div className="topic-footer">
                  <div className="topic-author">
                    {getUserAvatar(topic)}
                    <div className="author-info">
                      <div className="author-name">
                        {topic.first_name} {topic.last_name}
                      </div>
                      <div className="topic-meta">
                        <Clock size={14} />
                        <span>{formatDate(topic.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="topic-stats">
                    <div className="stat">
                      <MessageCircle size={16} />
                      <span>{topic.comment_count || 0} comments</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default Community;
