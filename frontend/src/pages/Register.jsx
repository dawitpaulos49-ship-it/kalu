import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    phone_visible: 1, // Default to visible
    gender: '',
    affiliation_type: '',
    fellowship: '',
    local_church: '',
    custom_church: ''
  });
  const { register, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prepare data for submission
    const submitData = { ...formData };
    
    // Handle "Other" church selection
    if (formData.affiliation_type === 'local_church' && formData.local_church === 'Other' && formData.custom_church) {
      submitData.local_church = formData.custom_church;
    }
    
    // If affiliation is fellowship, clear local_church
    if (formData.affiliation_type === 'fellowship') {
      submitData.local_church = '';
    }
    // If affiliation is local church, clear fellowship
    else if (formData.affiliation_type === 'local_church') {
      submitData.fellowship = '';
    }
    // If no affiliation, clear both
    else {
      submitData.fellowship = '';
      submitData.local_church = '';
    }
    
    // Remove frontend-only fields
    delete submitData.affiliation_type;
    delete submitData.custom_church;
    
    try {
      const success = await register(submitData);
      if (success) {
        toast.success('Registration successful!');
        navigate('/');
      } else {
        toast.error(error || 'Registration failed');
      }
    } catch (err) {
      toast.error('Registration failed. Please try again.');
      console.error('Registration error:', err);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-header">
          <BookOpen size={48} className="auth-icon" />
          <h1>Create Account</h1>
          <p>Start your Bible reading journey today</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                placeholder="First name"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                placeholder="Last name"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
            />
            <div className="checkbox-group" style={{ marginTop: '10px' }}>
              <label>
                <input
                  type="checkbox"
                  checked={formData.phone_visible === 1}
                  onChange={(e) => setFormData({ ...formData, phone_visible: e.target.checked ? 1 : 0 })}
                />
                Make my phone number visible to other members
              </label>
            </div>
            <p className="help-text">
              If unchecked, only admins and mentors will see your phone number.
            </p>
          </div>

          <div className="form-group">
            <label>Gender</label>
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password (min 6 characters)"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label>Affiliation</label>
            <select
              value={formData.affiliation_type}
              onChange={(e) => setFormData({ ...formData, affiliation_type: e.target.value })}
            >
              <option value="">Select Affiliation</option>
              <option value="fellowship">Fellowship</option>
              <option value="local_church">Local Church</option>
              <option value="none">None</option>
            </select>
          </div>

          {formData.affiliation_type === 'fellowship' && (
            <div className="form-group">
              <label>Fellowship</label>
              <select
                value={formData.fellowship}
                onChange={(e) => setFormData({ ...formData, fellowship: e.target.value })}
              >
                <option value="">Select Fellowship</option>
                <option value="HU Main Campus">HU Main Campus</option>
                <option value="HU Agri Campus">HU Agri Campus</option>
                <option value="HU Refferal Campus">HU Refferal Campus</option>
                <option value="HU Daye Campus">HU Daye Campus</option>
                <option value="HU Yirgalem Campus">HU Yirgalem Campus</option>
              </select>
            </div>
          )}

          {formData.affiliation_type === 'local_church' && (
            <div className="form-group">
              <label>Local Church</label>
              <select
                value={formData.local_church}
                onChange={(e) => setFormData({ ...formData, local_church: e.target.value })}
              >
                <option value="">Select Local Church</option>
                <option value="Mulu Wongel">Mulu Wongel</option>
                <option value="MKC">MKC</option>
                <option value="Hiwot Birhan">Hiwot Birhan</option>
                <option value="Addis Kidan Kahinat">Addis Kidan Kahinat</option>
                <option value="Other">Other</option>
              </select>
              {formData.local_church === 'Other' && (
                <input
                  type="text"
                  placeholder="Enter your church name"
                  value={formData.custom_church || ''}
                  onChange={(e) => setFormData({ ...formData, custom_church: e.target.value })}
                  style={{ marginTop: '10px' }}
                />
              )}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
