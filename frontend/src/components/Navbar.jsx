import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Users, Trophy, MessageSquare, Bell, User, LogOut, LayoutDashboard, Heart, Home } from 'lucide-react';
import useAuthStore from '../store/authStore';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/KaluLogo.png" className="navbar-brand">
          <img src="/KaluLogo.png" alt="Kalu Logo" style={{ height: '100px', marginRight: '30px' }} />
          <span>Bible Study</span>
        </Link>

        <div className="navbar-menu">
          <Link to="/" className="nav-link">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="/family" className="nav-link">
            <Home size={20} />
            <span>Family</span>
          </Link>
          <Link to="/plans" className="nav-link">
            <BookOpen size={20} />
            <span>Plans</span>
          </Link>
          <Link to="/groups" className="nav-link">
            <Users size={20} />
            <span>Groups</span>
          </Link>
          <Link to="/community" className="nav-link">
            <MessageSquare size={20} />
            <span>Community</span>
          </Link>
          <Link to="/prayers" className="nav-link">
            <Heart size={20} />
            <span>Prayers</span>
          </Link>
          <Link to="/leaderboard" className="nav-link">
            <Trophy size={20} />
            <span>Leaderboard</span>
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="nav-link">
              <User size={20} />
              <span>Admin</span>
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          <button className="icon-btn">
            <Bell size={20} />
          </button>
          <div className="user-menu">
            <Link to="/profile" className="user-link">
              <User size={20} />
              <span>{user?.first_name}</span>
            </Link>
            <button onClick={handleLogout} className="logout-btn">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
