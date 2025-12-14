import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Clock, MessageCircle } from 'lucide-react';
import { discussionAPI } from '../services/api';

const TopicDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    loadTopic();
  }, [id]);

  const loadTopic = async () => {
    try {
      setLoading(true);
      const response = await discussionAPI.getTopic(id);
      setTopic(response.data.topic);
      setComments(response.data.comments || []);
    } catch (error) {
      console.error('Error loading topic:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await discussionAPI.addComment(id, { content: newComment });
      setNewComment('');
      loadTopic(); // Refresh comments
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  if (loading) {
    return (
      <div className="container topic-detail">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading discussion...</p>
        </div>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="container topic-detail">
        <div className="empty-state">
          <MessageCircle size={48} />
          <h3>Discussion not found</h3>
          <p>This discussion may have been removed or doesn't exist.</p>
          <button className="btn-primary" onClick={() => navigate('/community')}>
            Back to Community
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container topic-detail">
      <div className="topic-header">
        <button className="back-button" onClick={() => navigate('/community')}>
          <ArrowLeft size={20} />
          Back to Community
        </button>
      </div>

      <div className="topic-main">
        <div className="topic-post">
          <div className="post-header">
            <div className="author-info">
              {getUserAvatar(topic)}
              <div>
                <div className="author-name">
                  {topic.first_name} {topic.last_name}
                </div>
                <div className="post-meta">
                  <Clock size={14} />
                  <span>{formatDate(topic.created_at)}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="post-content">
            <h1>{topic.title}</h1>
            <p>{topic.content}</p>
          </div>
        </div>

        <div className="comments-section">
          <h3>Comments ({comments.length})</h3>
          
          <div className="comments-list">
            {comments.length === 0 ? (
              <div className="no-comments">
                <p>No comments yet. Be the first to share your thoughts!</p>
              </div>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="comment">
                  <div className="comment-header">
                    <div className="author-info">
                      {getUserAvatar(comment)}
                      <div>
                        <div className="author-name">
                          {comment.first_name} {comment.last_name}
                        </div>
                        <div className="post-meta">
                          <Clock size={14} />
                          <span>{formatDate(comment.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="comment-content">
                    <p>{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="add-comment">
            <h4>Add a Comment</h4>
            <form onSubmit={handleAddComment}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts..."
                rows="4"
                required
              />
              <button type="submit" className="btn-primary">
                Post Comment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicDetail;