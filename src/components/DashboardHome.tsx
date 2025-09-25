import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bot, MapPin, Briefcase, GraduationCap, FileQuestion, BookOpen, ArrowRight, Users } from 'lucide-react';

const DashboardHome: React.FC = () => {
  const navigate = useNavigate();

  const dashboardCards = [
    { id: 'ai-mentor', path: '/dashboard/ai-mentor', title: 'AI Mentor', description: 'Get personalized career guidance.', icon: Bot, color: 'bg-blue-50 border-blue-200' },
    { id: 'career-roadmap', path: '/dashboard/career-roadmap', title: 'Career Roadmap', description: 'Generate a step-by-step career plan.', icon: MapPin, color: 'bg-green-50 border-green-200' },
    { id: 'mentorship', path: '/dashboard/mentorship', title: 'Mentorship', description: 'Connect with experienced mentors.', icon: Users, color: 'bg-teal-50 border-teal-200' },
    { id: 'opportunities', path: '/dashboard/opportunities', title: 'Opportunities', description: 'Find jobs and internships.', icon: Briefcase, color: 'bg-purple-50 border-purple-200' },
    { id: 'scholarships', path: '/dashboard/scholarships', title: 'Scholarships', description: 'Discover funding for your education.', icon: GraduationCap, color: 'bg-orange-50 border-orange-200' },
    { id: 'quiz', path: '/dashboard/quiz', title: 'Self-Evaluation Quiz', description: 'Test your skills and knowledge.', icon: FileQuestion, color: 'bg-red-50 border-red-200' },
    { id: 'resources', path: '/dashboard/resources', title: 'Learning Resources', description: 'Browse curated study materials.', icon: BookOpen, color: 'bg-indigo-50 border-indigo-200' },
  ];

  return (
    <div className="p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative mb-8 rounded-xl overflow-hidden h-64"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="absolute inset-0 flex flex-col justify-center px-8 text-white">
          <h2 className="text-3xl font-bold mb-2">Unlock Your Potential</h2>
          <p className="text-lg opacity-90">Personalized guidance to help you achieve your dreams.</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboardCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ scale: 1.02, y: -2 }}
              onClick={() => navigate(card.path)}
              className={`${card.color} border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-lg`}
            >
              <div className="flex items-start justify-between mb-4">
                <Icon className="w-8 h-8 text-slate-600" />
                <ArrowRight className="w-5 h-5 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">{card.title}</h3>
              <p className="text-slate-600">{card.description}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardHome;
