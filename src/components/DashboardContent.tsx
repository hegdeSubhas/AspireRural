
import React from "react";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";

const DashboardContent: React.FC = () => {
  return (
    <div className="p-8">
      {/* Animated Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-slate-800">
          Dashboard
        </h1>
        <p className="text-slate-500">
          Explore personalized tools and resources for your career journey.
        </p>
      </motion.div>

      {/* Dynamic Page Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-xl shadow-md p-6 min-h-[400px]"
      >
        <Outlet />
      </motion.div>
    </div>
  );
};

export default DashboardContent;
