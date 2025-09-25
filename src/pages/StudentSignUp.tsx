import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { toast } from 'sonner';
import { Loader2, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';

const StudentSignUp: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    date_of_birth: '',
    gender: '',
    phone_number: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: '',
    current_education: '',
    interests: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
          date_of_birth: formData.date_of_birth,
          gender: formData.gender,
          phone_number: formData.phone_number,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
          country: formData.country,
          current_education: formData.current_education,
          interests: formData.interests.split(',').map(i => i.trim()),
          role: 'student',
        },
      },
    });

    if (error) {
      toast.error(error.message);
    } else if (user) {
      toast.success('Registration successful! Please check your email to verify your account and complete the process.');
      navigate('/login');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-8"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Create Your Student Account</h1>
          <p className="text-slate-600 mt-2">Join AspireRural and start your journey to success.</p>
        </div>
        <form onSubmit={handleSignUp} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Form fields */}
          <div className="md:col-span-2"><h3 className="font-semibold text-lg text-slate-700">Account Information</h3></div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email Address</label>
            <input type="email" name="email" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input type="password" name="password" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>

          <div className="md:col-span-2 mt-4"><h3 className="font-semibold text-lg text-slate-700">Personal Details</h3></div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input type="text" name="full_name" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Date of Birth</label>
            <input type="date" name="date_of_birth" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Gender</label>
            <select name="gender" onChange={handleChange} required className="mt-1 block w-full input">
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Phone Number</label>
            <input type="tel" name="phone_number" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>

          <div className="md:col-span-2 mt-4"><h3 className="font-semibold text-lg text-slate-700">Address</h3></div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Street Address</label>
            <input type="text" name="address" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">City</label>
            <input type="text" name="city" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">State</label>
            <input type="text" name="state" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Pincode</label>
            <input type="text" name="pincode" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Country</label>
            <input type="text" name="country" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>

          <div className="md:col-span-2 mt-4"><h3 className="font-semibold text-lg text-slate-700">Academic & Interests</h3></div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Current Education</label>
            <input type="text" name="current_education" placeholder="e.g., 12th Grade, B.Tech 2nd Year" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Interests</label>
            <input type="text" name="interests" placeholder="e.g., Programming, Agriculture, Art" onChange={handleChange} required className="mt-1 block w-full input" />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <UserPlus className="mr-2" />}
              Sign Up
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

export default StudentSignUp;
