import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import useAuthStore from './store/authStore';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ReadingPlans from './pages/ReadingPlans';
import CreatePlan from './pages/CreatePlan';
import TodayReading from './pages/TodayReading';
import Progress from './pages/Progress';
import Groups from './pages/Groups';
import GroupDetails from './pages/GroupDetails';
import Notes from './pages/Notes';
import Community from './pages/Community';
import PrayerRequests from './pages/PrayerRequests';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import LeaderDashboard from './pages/LeaderDashboard';
import AdminDashboard from './pages/AdminDashboard';
import FamilyDashboard from './pages/FamilyDashboard';
import TopicDetail from './pages/TopicDetail';

function App() {
  const { verify, isAuthenticated, loading } = useAuthStore();

  useEffect(() => {
    verify();
  }, [verify]);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        {isAuthenticated && <Navbar />}
        <ToastContainer position="top-right" autoClose={3000} />
        
        <Routes>
          <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
          
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/family" element={<ProtectedRoute><FamilyDashboard /></ProtectedRoute>} />
          <Route path="/plans" element={<ProtectedRoute><ReadingPlans /></ProtectedRoute>} />
          <Route path="/plans/create" element={<ProtectedRoute><CreatePlan /></ProtectedRoute>} />
          <Route path="/today" element={<ProtectedRoute><TodayReading /></ProtectedRoute>} />
          <Route path="/progress/:planId" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
          <Route path="/groups" element={<ProtectedRoute><Groups /></ProtectedRoute>} />
          <Route path="/groups/:id" element={<ProtectedRoute><GroupDetails /></ProtectedRoute>} />
          <Route path="/notes" element={<ProtectedRoute><Notes /></ProtectedRoute>} />
          <Route path="/community" element={<ProtectedRoute><Community /></ProtectedRoute>} />
          <Route path="/community/topics/:id" element={<ProtectedRoute><TopicDetail /></ProtectedRoute>} />
          <Route path="/prayers" element={<ProtectedRoute><PrayerRequests /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/leader-dashboard" element={<ProtectedRoute><LeaderDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
