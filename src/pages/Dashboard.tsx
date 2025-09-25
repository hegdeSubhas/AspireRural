import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { profile } = useAuth();

  return (
    <div className="flex min-h-screen bg-amber-50">
      <Sidebar />
      <div className="flex-1 overflow-auto bg-gray-50">
        <header className="bg-white border-b px-8 py-6">
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome, {profile?.full_name || 'User'}!
          </h1>
          <p className="text-slate-600 mt-1">
            Your journey to a successful career starts here. Explore resources and find your path.
          </p>
        </header>
        <main className="h-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
