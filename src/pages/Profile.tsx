import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { toast } from 'sonner';
import { Loader2, UserCircle, Edit, Save, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { TablesUpdate } from '../types/supabase';

const Profile: React.FC = () => {
  const { profile, user, refreshProfile, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<TablesUpdate<'profiles'>>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name,
        date_of_birth: profile.date_of_birth,
        gender: profile.gender,
        phone_number: profile.phone_number,
        address: profile.address,
        city: profile.city,
        state: profile.state,
        pincode: profile.pincode,
        country: profile.country,
        current_education: profile.current_education,
        interests: profile.interests || [],
        expertise: profile.expertise,
      });
    }
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleInterestsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, interests: e.target.value.split(',').map(i => i.trim()) }));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    const { error } = await supabase
      .from('profiles')
      .update(formData)
      .eq('id', user.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Profile updated successfully!');
      await refreshProfile();
      setIsEditing(false);
    }
    setLoading(false);
  };

  if (authLoading || !profile) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-600" />
      </div>
    );
  }

  const renderField = (label: string, value: string | null | undefined) => (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="font-medium text-slate-800">{value || 'Not set'}</p>
    </div>
  );

  const renderInput = (label: string, name: keyof typeof formData, type = 'text', required = false) => (
    <div>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        value={(formData[name] as string) || ''}
        onChange={handleChange}
        required={required}
        className="mt-1 block w-full input"
      />
    </div>
  );

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-4 flex items-center gap-3">
          <UserCircle className="w-8 h-8 text-slate-600" />
          My Profile
        </h1>
        <p className="text-slate-600 text-lg">View and manage your personal information.</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex flex-col items-center text-center">
            <img
              src={profile.avatar_url || `https://api.dicebear.com/8.x/initials/svg?seed=${profile.full_name}`}
              alt="Profile Avatar"
              className="w-32 h-32 rounded-full mb-4 bg-gray-200 border-4 border-white shadow-md"
            />
            <h2 className="text-2xl font-bold text-slate-800">{profile.full_name}</h2>
            <p className="text-slate-500">{profile.email}</p>
            <p className="mt-1 text-sm font-semibold text-teal-600 bg-teal-50 px-3 py-1 rounded-full capitalize">{profile.role}</p>

            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="mt-6 w-full flex justify-center items-center gap-2 py-2 px-4 bg-slate-600 text-white rounded-lg hover:bg-slate-700"
              >
                <Edit className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>
        </motion.div>

        {/* Right Column */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 bg-white p-8 rounded-xl shadow-sm border">
          <form onSubmit={handleUpdateProfile}>
            {/* Personal Details */}
            <h3 className="text-xl font-semibold text-slate-800 mb-4 border-b pb-2">Personal Details</h3>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {isEditing ? renderInput('Full Name', 'full_name', 'text', true) : renderField('Full Name', profile.full_name)}
              {isEditing ? renderInput('Date of Birth', 'date_of_birth', 'date') : renderField('Date of Birth', profile.date_of_birth)}
              {isEditing ? (
                <div>
                  <label className="block text-sm font-medium text-slate-700">Gender</label>
                  <select name="gender" value={formData.gender || ''} onChange={handleChange} className="mt-1 block w-full input">
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              ) : renderField('Gender', profile.gender)}
              {isEditing ? renderInput('Phone Number', 'phone_number', 'tel') : renderField('Phone Number', profile.phone_number)}
            </div>

            {/* Address */}
            {profile.role === 'student' && (
              <>
                <h3 className="text-xl font-semibold text-slate-800 mb-4 border-b pb-2">Address</h3>
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {isEditing ? renderInput('Street Address', 'address') : renderField('Street Address', profile.address)}
                  {isEditing ? renderInput('City', 'city') : renderField('City', profile.city)}
                  {isEditing ? renderInput('State', 'state') : renderField('State', profile.state)}
                  {isEditing ? renderInput('Pincode', 'pincode') : renderField('Pincode', profile.pincode)}
                  {isEditing ? renderInput('Country', 'country') : renderField('Country', profile.country)}
                </div>
              </>
            )}

            {/* Academic / Expertise */}
            <h3 className="text-xl font-semibold text-slate-800 mb-4 border-b pb-2">{profile.role === 'student' ? 'Academic & Interests' : 'Expertise'}</h3>
            <div className="grid md:grid-cols-1 gap-4">
              {profile.role === 'student' ? (
                <>
                  {isEditing ? renderInput('Current Education', 'current_education') : renderField('Current Education', profile.current_education)}
                  {isEditing ? (
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Interests (comma-separated)</label>
                      <input type="text" name="interests" value={Array.isArray(formData.interests) ? formData.interests.join(', ') : ''} onChange={handleInterestsChange} className="mt-1 block w-full input" />
                    </div>
                  ) : renderField('Interests', profile.interests?.join(', '))}
                </>
              ) : (
                <>
                  {isEditing ? renderInput('Area of Expertise', 'expertise') : renderField('Area of Expertise', profile.expertise)}
                </>
              )}
            </div>

            {isEditing && (
              <div className="mt-8 flex justify-end gap-4">
                <button type="button" onClick={() => setIsEditing(false)} className="flex items-center gap-2 py-2 px-4 bg-gray-200 text-slate-700 rounded-lg hover:bg-gray-300">
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button type="submit" disabled={loading} className="flex items-center gap-2 py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
                  {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </motion.div>
      </div>
      <style>{`.input { padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; width: 100%; background: #f8fafc; }`}</style>
    </div>
  );
};

export default Profile;
