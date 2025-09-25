import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import MentorList from '../components/mentorship/MentorList';
import RequestList from '../components/mentorship/RequestList';
import { Loader2, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const Mentorship: React.FC = () => {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-600" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-4 flex items-center gap-3">
          <Users className="w-8 h-8 text-teal-600" />
          Mentorship Hub
        </h1>
        <p className="text-slate-600 text-lg">
          {profile?.role === 'student'
            ? 'Connect with experienced professionals to guide your career.'
            : 'Manage your mentorship requests and guide aspiring students.'}
        </p>
      </motion.div>
      {profile?.role === 'student' && <MentorList />}
      {profile?.role === 'mentor' && <RequestList />}
    </div>
  );
};

export default Mentorship;
