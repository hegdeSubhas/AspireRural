import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Search, ExternalLink } from 'lucide-react';

const scholarshipPortals = [
  { name: 'National Scholarship Portal (NSP)', url: 'https://scholarships.gov.in/', description: 'A one-stop platform for central and state government scholarships.' },
  { name: 'UGC Scholarships', url: 'https://www.ugc.gov.in/scholarships', description: 'Scholarships and fellowships offered by the University Grants Commission.' },
  { name: 'AICTE Scholarships', url: 'https://www.aicte-india.org/schemes/students-development-schemes', description: 'Schemes for students in technical education by AICTE.' },
  { name: 'Buddy4Study', url: 'https://www.buddy4study.com/', description: 'India\'s largest scholarship platform, listing private and government scholarships.' },
  { name: 'Tata Trusts Scholarships', url: 'https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants', description: 'Educational grants for students pursuing higher education in India.' },
  { name: 'Reliance Foundation Scholarships', url: 'https://www.reliancefoundation.org/education/scholarships', description: 'Scholarships for undergraduate and postgraduate students in various fields.' },
];

const Scholarships: React.FC = () => {
  const [query, setQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const searchTerm = `${query} scholarship India`;
    const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchTerm)}`;
    window.open(googleSearchUrl, '_blank');
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-4 flex items-center gap-3">
          <GraduationCap className="w-8 h-8 text-orange-600" />
          Indian Scholarships
        </h1>
        <p className="text-slate-600 text-lg">
          Find funding opportunities to support your education in India.
        </p>
      </motion.div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl p-6 shadow-sm border mb-8">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-grow w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'Engineering scholarship for girls', 'B.Tech scholarship'"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <button type="submit" className="w-full md:w-auto px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center gap-2">
            <Search className="w-5 h-5" />
            Search on Google
          </button>
        </form>
      </div>

      {/* Scholarship Portals */}
      <motion.div layout>
        <h2 className="text-2xl font-semibold text-slate-800 mb-4">Major Scholarship Portals</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {scholarshipPortals.map((portal, index) => (
            <motion.a
              key={portal.name}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-lg hover:-translate-y-1 transition-all flex items-center justify-between"
            >
              <div>
                <h3 className="font-bold text-slate-800 text-lg">{portal.name}</h3>
                <p className="text-slate-600 text-sm">{portal.description}</p>
              </div>
              <ExternalLink className="w-5 h-5 text-orange-600 flex-shrink-0 ml-4" />
            </motion.a>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Scholarships;
