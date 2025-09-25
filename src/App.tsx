import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import StudentSignUp from './pages/StudentSignUp';
import MentorSignUp from './pages/MentorSignUp';
import DashboardHome from './components/DashboardHome';
import AIMentor from './components/AIMentor';
import CareerRoadmap from './components/CareerRoadmap';
import Opportunities from './components/Opportunities';
import Scholarships from './components/Scholarships';
import Quiz from './components/Quiz';
import Resources from './components/Resources';
import Mentorship from './pages/Mentorship';
import Profile from './pages/Profile';
import { Loader2 } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-amber-50">
        <Loader2 className="h-12 w-12 animate-spin text-slate-600" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

function App() {
  const { session } = useAuth();

  return (
    <Router>
      <Routes>
        <Route path="/" element={session ? <Navigate to="/dashboard" /> : <LandingPage />} />
        <Route path="/login" element={session ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup-student" element={session ? <Navigate to="/dashboard" /> : <StudentSignUp />} />
        <Route path="/signup-mentor" element={session ? <Navigate to="/dashboard" /> : <MentorSignUp />} />
        
        <Route 
          path="/dashboard" 
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        >
          <Route index element={<DashboardHome />} />
          <Route path="ai-mentor" element={<AIMentor />} />
          <Route path="career-roadmap" element={<CareerRoadmap />} />
          <Route path="opportunities" element={<Opportunities />} />
          <Route path="scholarships" element={<Scholarships />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="resources" element={<Resources />} />
          <Route path="mentorship" element={<Mentorship />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
