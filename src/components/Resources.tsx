import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ExternalLink, Play, Search, Filter, Globe, AlertTriangle } from 'lucide-react';

interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
}

interface LearningWebsite {
  name: string;
  url: string;
  description: string;
  category: string;
  isFree: boolean;
}

const domains = [
  { id: 'web-development', name: 'Web Development', keywords: 'web development programming HTML CSS JavaScript' },
  { id: 'data-science', name: 'Data Science', keywords: 'data science python machine learning analytics' },
  { id: 'digital-marketing', name: 'Digital Marketing', keywords: 'digital marketing SEO social media advertising' },
  { id: 'agriculture', name: 'Agriculture Technology', keywords: 'agriculture technology farming smart agriculture' },
  { id: 'business', name: 'Business & Entrepreneurship', keywords: 'business entrepreneurship startup management' },
  { id: 'design', name: 'Design & Creativity', keywords: 'graphic design UI UX creative design' },
];

const learningWebsites: LearningWebsite[] = [
    { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org', description: 'Learn to code for free with interactive lessons and projects', category: 'Programming', isFree: true },
    { name: 'Khan Academy', url: 'https://www.khanacademy.org', description: 'Free online courses on various subjects including computer science', category: 'General Education', isFree: true },
    { name: 'Coursera', url: 'https://www.coursera.org', description: 'Online courses from top universities (financial aid available)', category: 'Higher Education', isFree: false },
    { name: 'edX', url: 'https://www.edx.org', description: 'Free online courses from MIT, Harvard, and other top institutions', category: 'Higher Education', isFree: true },
    { name: 'MDN Web Docs', url: 'https://developer.mozilla.org', description: 'Comprehensive web development documentation and tutorials', category: 'Web Development', isFree: true },
    { name: 'Codecademy', url: 'https://www.codecademy.com', description: 'Interactive coding lessons (free tier available)', category: 'Programming', isFree: false },
    { name: 'Google Digital Garage', url: 'https://learndigital.withgoogle.com', description: 'Free digital marketing and business courses from Google', category: 'Digital Marketing', isFree: true },
    { name: 'HubSpot Academy', url: 'https://academy.hubspot.com', description: 'Free marketing, sales, and customer service courses', category: 'Business', isFree: true },
    { name: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu', description: 'Free course materials from MIT classes', category: 'Higher Education', isFree: true },
    { name: 'YouTube Creator Academy', url: 'https://creatoracademy.youtube.com', description: 'Learn content creation and digital marketing', category: 'Creative', isFree: true }
];

const Resources: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState('web-development');
  const [searchQuery, setSearchQuery] = useState('');
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const getMockVideos = useCallback((domain: string): YouTubeVideo[] => {
    const domainName = domains.find(d => d.id === domain)?.name || 'Selected Topic';
    return [
      { id: 'mock1', title: `Complete ${domainName} Course for Beginners`, description: 'A comprehensive tutorial covering all the basics you need to get started.', thumbnail: 'https://img-wrapper.vercel.app/image?url=https://placehold.co/320x180/E1F5FE/0288D1?text=Course', channelTitle: 'TechEd', publishedAt: '2025-01-15' },
      { id: 'mock2', title: `${domainName} Projects for Your Portfolio`, description: 'Build real-world projects to showcase your skills.', thumbnail: 'https://img-wrapper.vercel.app/image?url=https://placehold.co/320x180/E8F5E9/388E3C?text=Projects', channelTitle: 'CodeMentor', publishedAt: '2025-01-10' },
      { id: 'mock3', title: `Career Guide: ${domainName}`, description: 'Everything you need to know to start a career in this field.', thumbnail: 'https://img-wrapper.vercel.app/image?url=https://placehold.co/320x180/FFF3E0/F57C00?text=Guide', channelTitle: 'CareerPath', publishedAt: '2025-01-05' }
    ];
  }, []);

  const fetchYouTubeVideos = useCallback(async (domain: string) => {
    setIsLoadingVideos(true);
    setApiError(null);
    
    try {
      const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
      
      if (!apiKey || apiKey === 'YOUR_API_KEY') {
        setYoutubeVideos(getMockVideos(domain));
        setApiError('YouTube API key not configured. Showing sample data.');
        return;
      }

      const selectedDomainData = domains.find(d => d.id === domain);
      const searchKeywords = selectedDomainData?.keywords || domain;
      
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?` +
        `part=snippet&` +
        `q=${encodeURIComponent(searchKeywords + ' tutorial course')}&` +
        `type=video&` +
        `maxResults=12&` +
        `order=relevance&` +
        `videoDuration=medium&` +
        `videoDefinition=high&` +
        `key=${apiKey}`
      );

      if (!response.ok) {
        throw new Error(`YouTube API request failed with status ${response.status}`);
      }

      const data = await response.json();
      
      const videos: YouTubeVideo[] = data.items.map((item: any) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.medium.url,
        channelTitle: item.snippet.channelTitle,
        publishedAt: item.snippet.publishedAt
      }));

      setYoutubeVideos(videos);
    } catch (error) {
      console.error('Error fetching YouTube videos:', error);
      setYoutubeVideos(getMockVideos(domain));
      setApiError('Failed to fetch YouTube videos. Showing sample data.');
    } finally {
      setIsLoadingVideos(false);
    }
  }, [getMockVideos]);

  useEffect(() => {
    fetchYouTubeVideos(selectedDomain);
  }, [selectedDomain, fetchYouTubeVideos]);

  const filteredWebsites = learningWebsites.filter(website =>
    website.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    website.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    website.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-4 flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-green-600" />
          Learning Resources
        </h1>
        <p className="text-slate-600 text-lg">
          Discover curated learning materials, courses, and tutorials to advance your skills.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
        <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Choose Your Domain
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {domains.map((domain) => (
            <button key={domain.id} onClick={() => setSelectedDomain(domain.id)} className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${selectedDomain === domain.id ? 'border-green-600 bg-green-50 text-green-700' : 'border-gray-200 bg-white text-slate-600 hover:border-green-300'}`}>
              {domain.name}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <div className="bg-white rounded-xl p-6 shadow-sm border h-full">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-600" />
              Learning Websites
            </h2>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Search websites..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2">
              {filteredWebsites.map((website, index) => (
                <motion.div key={website.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-800 mb-1">{website.name}</h3>
                      <p className="text-sm text-slate-600 mb-2">{website.description}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{website.category}</span>
                        {website.isFree && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Free</span>}
                      </div>
                    </div>
                    <a href={website.url} target="_blank" rel="noopener noreferrer" className="ml-3 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
          <div className="bg-white rounded-xl p-6 shadow-sm border h-full">
            <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Play className="w-5 h-5 text-red-600" />
              YouTube Courses
            </h2>
            {apiError && (
              <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> {apiError}
              </div>
            )}
            {isLoadingVideos ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                <span className="ml-3 text-slate-600">Loading videos...</span>
              </div>
            ) : (
              <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2">
                {youtubeVideos.map((video, index) => (
                  <motion.div key={video.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="border border-gray-200 rounded-lg overflow-hidden hover:border-red-300 transition-colors">
                    <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer" className="block">
                      <div className="flex gap-3 p-3">
                        <img src={video.thumbnail} alt={video.title} className="w-24 h-16 object-cover rounded flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-slate-800 text-sm leading-tight mb-1 line-clamp-2">{video.title}</h3>
                          <p className="text-xs text-slate-600 mb-1 truncate">{video.channelTitle}</p>
                          <p className="text-xs text-slate-500">{new Date(video.publishedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </a>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Resources;
