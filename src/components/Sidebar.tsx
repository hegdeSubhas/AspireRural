import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Bot, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  FileQuestion, 
  BookOpen,
  Users,
  LogOut,
  Target,
  UserCircle
} from 'lucide-react';
import { toast } from 'sonner';

const Sidebar: React.FC = () => {
  const { logout, profile } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { id: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', path: '/dashboard/profile', label: 'My Profile', icon: UserCircle },
    { id: 'ai-mentor', path: '/dashboard/ai-mentor', label: 'AI Mentor', icon: Bot },
    { id: 'career-roadmap', path: '/dashboard/career-roadmap', label: 'Career Roadmap', icon: MapPin },
    { id: 'mentorship', path: '/dashboard/mentorship', label: 'Mentorship', icon: Users },
    { id: 'opportunities', path: '/dashboard/opportunities', label: 'Opportunities', icon: Briefcase },
    { id: 'scholarships', path: '/dashboard/scholarships', label: 'Scholarships', icon: GraduationCap },
    { id: 'quiz', path: '/dashboard/quiz', label: 'Quiz', icon: FileQuestion },
    { id: 'resources', path: '/dashboard/resources', label: 'Resources', icon: BookOpen },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('You have been logged out.');
      navigate('/');
    } catch (error) {
      toast.error('Failed to log out. Please try again.');
    }
  };

  return (
    <motion.div 
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.6 }}
      className="w-64 bg-slate-700 text-white min-h-screen flex flex-col"
    >
      <div className="p-6 border-b border-slate-600">
        <div className="flex items-center gap-3">
          <Target className="w-8 h-8 text-amber-400" />
          <span className="text-xl font-bold">Learn2Lead</span>
        </div>
      </div>

      <nav className="mt-6 flex-grow overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/dashboard'}
              className={({ isActive }) => 
                `w-full flex items-center gap-3 px-6 py-3 text-left hover:bg-slate-600 transition-colors ${
                  isActive ? 'bg-slate-600 border-r-4 border-amber-400' : ''
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-600">
        <div 
            className="w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg transition-colors mb-2"
        >
            <img 
                src={profile?.avatar_url || `https://api.dicebear.com/8.x/initials/svg?seed=${profile?.full_name || 'User'}`} 
                alt="User Avatar" 
                className="w-10 h-10 rounded-full bg-slate-500"
            />
            <div className="overflow-hidden">
                <p className="font-semibold text-sm truncate">{profile?.full_name || 'User'}</p>
                <p className="text-xs text-slate-300 truncate">{profile?.email}</p>
            </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 text-left text-red-300 hover:bg-red-900/50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
