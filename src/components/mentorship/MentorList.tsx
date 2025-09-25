import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Tables } from '../../types/supabase';
import { toast } from 'sonner';
import { Loader2, UserCheck, Send } from 'lucide-react';
import { motion } from 'framer-motion';

type MentorProfile = Tables<'profiles'>;

const MentorList: React.FC = () => {
  const { user } = useAuth();
  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestedMentorIds, setRequestedMentorIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchMentorsAndRequests = async () => {
      setLoading(true);
      // Fetch mentors
      const { data: mentorData, error: mentorError } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'mentor');

      if (mentorError) {
        toast.error('Failed to fetch mentors.');
      } else {
        setMentors(mentorData);
      }

      // Fetch existing requests for the current student
      if (user) {
        const { data: requestData, error: requestError } = await supabase
          .from('mentorships')
          .select('mentor_id')
          .eq('student_id', user.id);
        
        if (!requestError) {
          setRequestedMentorIds(new Set(requestData.map(r => r.mentor_id)));
        }
      }
      setLoading(false);
    };

    fetchMentorsAndRequests();
  }, [user]);

  const handleRequestMentorship = async (mentorId: string) => {
    if (!user) return toast.error('You must be logged in to request mentorship.');
    
    const { error } = await supabase.from('mentorships').insert({
      student_id: user.id,
      mentor_id: mentorId,
      status: 'pending',
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Mentorship request sent!');
      setRequestedMentorIds(prev => new Set(prev).add(mentorId));
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><Loader2 className="animate-spin h-8 w-8 text-teal-600" /></div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mentors.map((mentor, index) => (
        <motion.div
          key={mentor.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg transition-shadow"
        >
          <div className="flex items-center gap-4 mb-4">
            <img src={mentor.avatar_url || `https://api.dicebear.com/8.x/initials/svg?seed=${mentor.full_name}`} alt={mentor.full_name} className="w-16 h-16 rounded-full bg-gray-200" />
            <div>
              <h3 className="font-bold text-slate-800 text-lg">{mentor.full_name}</h3>
              <p className="text-teal-600 font-medium text-sm">{mentor.expertise}</p>
            </div>
          </div>
          <p className="text-sm text-slate-600 mb-4">
            Experienced professional in {mentor.expertise} ready to guide you.
          </p>
          <button
            onClick={() => handleRequestMentorship(mentor.id)}
            disabled={requestedMentorIds.has(mentor.id)}
            className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {requestedMentorIds.has(mentor.id) ? (
              <>
                <UserCheck className="w-4 h-4" />
                Requested
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Request Mentorship
              </>
            )}
          </button>
        </motion.div>
      ))}
    </div>
  );
};

export default MentorList;
