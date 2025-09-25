import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { toast } from 'sonner';
import { Loader2, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';

const MentorSignUp: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    expertise: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user }, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: formData.full_name,
          expertise: formData.expertise,
          role: 'mentor',
        },
      },
    });

    if (error) {
      toast.error(error.message);
    } else if (user) {
      toast.success('Registration successful! Please check your email to verify your account.');
      navigate('/login');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-cyan-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-xl shadow-lg p-8"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Become a Mentor</h1>
          <p className="text-slate-600 mt-2">Share your knowledge and guide the next generation.</p>
        </div>
        <form onSubmit={handleSignUp} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input type="text" name="full_name" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email Address</label>
            <input type="email" name="email" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input type="password" name="password" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Area of Expertise</label>
            <input type="text" name="expertise" placeholder="e.g., Software Engineering, Agriculture" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <UserPlus className="mr-2" />}
              Sign Up as Mentor
            </button>
          </div>
        </form>
        <div className="mt-6 text-center text-sm">
          <p className="text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
              Log In
            </Link>
          </p>
        </div>
      </motion.div>
      <style>{`.input { padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; width: 100%; }`}</style>
    </div>
  );
};

export default MentorSignUp;
