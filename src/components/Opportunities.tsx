import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Search, ExternalLink } from 'lucide-react';

const jobPortals = [
  { name: 'Naukri.com', url: 'https://www.naukri.com/', description: 'India’s largest job portal.' },
  { name: 'LinkedIn Jobs', url: 'https://www.linkedin.com/jobs/', description: 'Professional networking and job searching.' },
  { name: 'Internshala', url: 'https://internshala.com/', description: 'Platform for internships and fresher jobs.' },
  { name: 'Indeed India', url: 'https://in.indeed.com/', description: 'Global job search engine with a strong presence in India.' },
];

const Opportunities: React.FC = () => {
  const [query, setQuery] = useState('');
  const [jobType, setJobType] = useState<'jobs' | 'internships'>('jobs');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const searchTerm = `${query} ${jobType} in India`;
    const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(searchTerm)}`;
    window.open(googleSearchUrl, '_blank');
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-4 flex items-center gap-3">
          <Briefcase className="w-8 h-8 text-purple-600" />
          Opportunities in India
        </h1>
        <p className="text-slate-600 text-lg">
          Search for jobs and internships across India.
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
              placeholder="e.g., 'Software Engineer', 'Marketing Intern'"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <button type="submit" className="w-full md:w-auto px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2">
            <Search className="w-5 h-5" />
            Search on Google
          </button>
        </form>
        <div className="mt-4 flex gap-4">
          <button onClick={() => setJobType('jobs')} className={`px-4 py-2 rounded-lg text-sm font-medium ${jobType === 'jobs' ? 'bg-purple-100 text-purple-700' : 'text-slate-600 hover:bg-gray-100'}`}>Jobs</button>
          <button onClick={() => setJobType('internships')} className={`px-4 py-2 rounded-lg text-sm font-medium ${jobType === 'internships' ? 'bg-purple-100 text-purple-700' : 'text-slate-600 hover:bg-gray-100'}`}>Internships</button>
        </div>
      </div>

      {/* Job Portals */}
      <motion.div layout>
        <h2 className="text-2xl font-semibold text-slate-800 mb-4">Popular Indian Job Portals</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobPortals.map((portal, index) => (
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
              <ExternalLink className="w-5 h-5 text-purple-600 flex-shrink-0 ml-4" />
            </motion.a>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Opportunities;
