import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { Tables } from '../../types/supabase';
import { toast } from 'sonner';
import { Loader2, Check, X } from 'lucide-react';
import { motion } from 'framer-motion';

type MentorshipRequest = Tables<'mentorships'> & {
  profiles: { full_name: string; email: string; interests: string[] | null };
};

const RequestList: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('mentorships')
      .select('*, profiles:student_id (full_name, email, interests)')
      .eq('mentor_id', user.id)
      .eq('status', 'pending');

    if (error) {
      toast.error('Failed to fetch mentorship requests.');
    } else {
      setRequests(data as MentorshipRequest[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleUpdateRequest = async (requestId: number, status: 'accepted' | 'rejected') => {
    const { error } = await supabase
      .from('mentorships')
      .update({ status })
      .eq('id', requestId);

    if (error) {
      toast.error(`Failed to ${status === 'accepted' ? 'accept' : 'reject'} request.`);
    } else {
      toast.success(`Request ${status}.`);
      fetchRequests(); // Refresh the list
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><Loader2 className="animate-spin h-8 w-8 text-teal-600" /></div>;
  }
  
  if (requests.length === 0) {
    return <div className="text-center py-10 text-slate-500">You have no pending mentorship requests.</div>
  }

  return (
    <div className="space-y-4">
      {requests.map((request, index) => (
        <motion.div
          key={request.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h3 className="font-bold text-slate-800 text-lg">{request.profiles.full_name}</h3>
              <p className="text-slate-600 text-sm">{request.profiles.email}</p>
              {request.profiles.interests && (
                <p className="text-xs text-slate-500 mt-1">
                  Interests: {request.profiles.interests.join(', ')}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleUpdateRequest(request.id, 'accepted')}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
              >
                <Check className="w-4 h-4" />
                Accept
              </button>
              <button
                onClick={() => handleUpdateRequest(request.id, 'rejected')}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
              >
                <X className="w-4 h-4" />
                Decline
              </button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default RequestList;
