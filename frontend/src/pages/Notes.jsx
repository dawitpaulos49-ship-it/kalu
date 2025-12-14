import { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, Filter, Edit3, Highlighter, Eye, EyeOff, Trash2, Save, X } from 'lucide-react';
import { noteAPI } from '../services/api';
import './Notes.css';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [formData, setFormData] = useState({
    book: '',
    chapter: '',
    verse_start: '',
    verse_end: '',
    note_type: 'note',
    content: '',
    highlight_color: '#FFEAA7',
    is_private: true
  });

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setLoading(true);
      const response = await noteAPI.getAll();
      setNotes(response.data.notes || []);
    } catch (error) {
      console.error('Error loading notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await noteAPI.update(editingNote.id, formData);
      } else {
        await noteAPI.create(formData);
      }
      setFormData({
        book: '',
        chapter: '',
        verse_start: '',
        verse_end: '',
        note_type: 'note',
        content: '',
        highlight_color: '#FFEAA7',
        is_private: true
      });
      setShowCreateForm(false);
      setEditingNote(null);
      loadNotes();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setFormData({
      book: note.book || '',
      chapter: note.chapter || '',
      verse_start: note.verse_start || '',
      verse_end: note.verse_end || '',
      note_type: note.note_type || 'note',
      content: note.content || '',
      highlight_color: note.highlight_color || '#FFEAA7',
      is_private: note.is_private === 1
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await noteAPI.delete(noteId);
        loadNotes();
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.book?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.content?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || note.note_type === filterType;
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="container notes">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading your notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container notes">
      <div className="notes-header">
        <div className="header-content">
          <BookOpen size={32} className="book-icon" />
          <div>
            <h1>Notes & Highlights</h1>
            <p className="subtitle">Manage your personal notes and highlights</p>
          </div>
        </div>
        
        <button 
          className="btn-primary"
          onClick={() => {
            setShowCreateForm(!showCreateForm);
            setEditingNote(null);
            setFormData({
              book: '',
              chapter: '',
              verse_start: '',
              verse_end: '',
              note_type: 'note',
              content: '',
              highlight_color: '#FFEAA7',
              is_private: true
            });
          }}
        >
          <Plus size={20} />
          {showCreateForm ? 'Cancel' : 'New Note'}
        </button>
      </div>

      {showCreateForm && (
        <div className="create-note-form">
          <h3>{editingNote ? 'Edit Note' : 'Create New Note'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="book">Book *</label>
                <input
                  type="text"
                  id="book"
                  value={formData.book}
                  onChange={(e) => setFormData({...formData, book: e.target.value})}
                  placeholder="e.g., Genesis"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="chapter">Chapter *</label>
                <input
                  type="number"
                  id="chapter"
                  value={formData.chapter}
                  onChange={(e) => setFormData({...formData, chapter: e.target.value})}
                  placeholder="e.g., 1"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="verse_start">Verse Start</label>
                <input
                  type="number"
                  id="verse_start"
                  value={formData.verse_start}
                  onChange={(e) => setFormData({...formData, verse_start: e.target.value})}
                  placeholder="e.g., 1"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="verse_end">Verse End</label>
                <input
                  type="number"
                  id="verse_end"
                  value={formData.verse_end}
                  onChange={(e) => setFormData({...formData, verse_end: e.target.value})}
                  placeholder="e.g., 5"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="note_type">Type</label>
                <select
                  id="note_type"
                  value={formData.note_type}
                  onChange={(e) => setFormData({...formData, note_type: e.target.value})}
                >
                  <option value="note">Note</option>
                  <option value="highlight">Highlight</option>
                </select>
              </div>
              
              {formData.note_type === 'highlight' && (
                <div className="form-group">
                  <label htmlFor="highlight_color">Highlight Color</label>
                  <input
                    type="color"
                    id="highlight_color"
                    value={formData.highlight_color}
                    onChange={(e) => setFormData({...formData, highlight_color: e.target.value})}
                  />
                </div>
              )}
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="is_private"
                  checked={formData.is_private}
                  onChange={(e) => setFormData({...formData, is_private: e.target.checked})}
                />
                <label htmlFor="is_private">
                  <EyeOff size={16} />
                  Private Note
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="content">Content *</label>
              <textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                placeholder="Write your note or reflection here..."
                rows="6"
                required
              />
            </div>
            
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowCreateForm(false)}>
                <X size={16} />
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                <Save size={16} />
                {editingNote ? 'Update Note' : 'Save Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="notes-controls">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-bar">
          <Filter size={20} />
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">All Types</option>
            <option value="note">Notes</option>
            <option value="highlight">Highlights</option>
          </select>
        </div>
      </div>

      <div className="notes-list">
        {filteredNotes.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={48} />
            <h3>No notes yet</h3>
            <p>Start by creating your first note or highlight</p>
            <button className="btn-primary" onClick={() => setShowCreateForm(true)}>
              Create First Note
            </button>
          </div>
        ) : (
          filteredNotes.map(note => (
            <div key={note.id} className={`note-card ${note.note_type}`}>
              <div className="note-header">
                <div className="note-reference">
                  <h3>{note.book} {note.chapter}:{note.verse_start}{note.verse_end ? `-${note.verse_end}` : ''}</h3>
                  <span className={`note-type-badge ${note.note_type}`}>
                    {note.note_type === 'note' ? <Edit3 size={14} /> : <Highlighter size={14} />}
                    {note.note_type}
                  </span>
                </div>
                
                <div className="note-meta">
                  <span className="note-date">{formatDate(note.created_at)}</span>
                  {note.is_private === 1 ? (
                    <span className="private-indicator">
                      <EyeOff size={14} />
                      Private
                    </span>
                  ) : (
                    <span className="public-indicator">
                      <Eye size={14} />
                      Public
                    </span>
                  )}
                </div>
              </div>
              
              {note.note_type === 'highlight' && (
                <div 
                  className="highlight-preview"
                  style={{ backgroundColor: note.highlight_color || '#FFEAA7' }}
                >
                  <p>{note.content.substring(0, 100)}{note.content.length > 100 ? '...' : ''}</p>
                </div>
              )}
              
              <div className="note-content">
                <p>{note.content}</p>
              </div>
              
              <div className="note-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => handleEdit(note)}
                >
                  <Edit3 size={16} />
                  Edit
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => handleDelete(note.id)}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notes;
