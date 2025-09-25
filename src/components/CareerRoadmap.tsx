import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Target, BookOpen, Briefcase, Send, Loader2, AlertTriangle } from 'lucide-react';

interface RoadmapStep {
  phase: string;
  duration: string;
  skills: string[];
  resources: string[];
  milestones: string[];
}

interface CareerRoadmap {
  title: string;
  overview: string;
  steps: RoadmapStep[];
  totalDuration: string;
}

const CareerRoadmap: React.FC = () => {
  const [interest, setInterest] = useState('');
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateFallbackRoadmap = (interest: string): CareerRoadmap => ({
    title: `Career Roadmap for ${interest}`,
    overview: `A comprehensive learning path to build expertise in ${interest}. This is a sample roadmap. For a personalized one, please configure your API key.`,
    totalDuration: "12-18 months",
    steps: [
      { phase: "Foundation Building (Months 1-3)", duration: "3 months", skills: ["Basic concepts", "Industry fundamentals"], resources: ["Online courses", "Beginner tutorials"], milestones: ["Complete basic certification", "Build first project"] },
      { phase: "Skill Development (Months 4-8)", duration: "5 months", skills: ["Intermediate techniques", "Best practices"], resources: ["Advanced courses", "Practice projects"], milestones: ["Complete intermediate projects", "Build portfolio"] },
      { phase: "Specialization (Months 9-12)", duration: "4 months", skills: ["Advanced concepts", "Specialization areas"], resources: ["Expert-level content", "Research papers"], milestones: ["Choose specialization", "Advanced projects"] },
      { phase: "Career Preparation (Months 13-18)", duration: "6 months", skills: ["Professional skills", "Interview preparation"], resources: ["Career guidance", "Mock interviews"], milestones: ["Apply for positions", "Land first role"] }
    ]
  });

  const generateRoadmap = async () => {
    if (!interest.trim()) return;
    
    setIsLoading(true);
    setError(null);
    setRoadmap(null);
    
    try {
      const apiKey = import.meta.env.VITE_SONAR_API_KEY;
      
      if (!apiKey || apiKey.includes('YOUR_API_KEY')) {
        setRoadmap(generateFallbackRoadmap(interest));
        setError("Perplexity API key not configured. Showing a sample roadmap.");
        setIsLoading(false);
        return;
      }

      const url = 'https://api.perplexity.ai/chat/completions';
      const headers = { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' };
      const payload = {
        model: 'sonar-pro',
        messages: [
          { role: 'system', content: 'You are a career guidance expert. Return a response as a valid JSON object with this exact structure: { "title": "string", "overview": "string", "totalDuration": "string", "steps": [{ "phase": "string", "duration": "string", "skills": ["string"], "resources": ["string"], "milestones": ["string"] }] }. Make it practical for rural students with limited resources.' },
          { role: 'user', content: `Create a detailed career roadmap for someone interested in "${interest}". Ensure the output is a valid JSON object as specified in the system prompt.` }
        ],
        stream: false
      };

      const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      const content = data.choices[0].message.content;
      
      try {
        const roadmapData = JSON.parse(content);
        setRoadmap(roadmapData);
      } catch (parseError) {
        throw new Error("Failed to parse API response. The content was not valid JSON.");
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      console.error('Error generating roadmap:', errorMessage);
      setError(`Failed to generate roadmap: ${errorMessage}. Showing a sample instead.`);
      setRoadmap(generateFallbackRoadmap(interest));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-4 flex items-center gap-3">
          <MapPin className="w-8 h-8 text-blue-600" />
          Career Roadmap Generator
        </h1>
        <p className="text-slate-600 text-lg">Get a personalized learning path tailored to your interests and career goals.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-xl p-6 shadow-sm border mb-8">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">What are you interested in?</h2>
        <div className="flex gap-3">
          <input type="text" value={interest} onChange={(e) => setInterest(e.target.value)} placeholder="e.g., Web Development, Data Science, Digital Marketing..." className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" onKeyPress={(e) => e.key === 'Enter' && generateRoadmap()} />
          <button onClick={generateRoadmap} disabled={!interest.trim() || isLoading} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2">
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            Generate Roadmap
          </button>
        </div>
      </motion.div>

      {error && (
        <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}

      {roadmap && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="space-y-6">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border">
            <h2 className="text-2xl font-bold text-slate-800 mb-3">{roadmap.title}</h2>
            <p className="text-slate-700 mb-4">{roadmap.overview}</p>
            <div className="flex items-center gap-4 text-sm">
              <span className="bg-blue-600 text-white px-3 py-1 rounded-full">Total Duration: {roadmap.totalDuration}</span>
              <span className="bg-green-600 text-white px-3 py-1 rounded-full">{roadmap.steps.length} Learning Phases</span>
            </div>
          </div>

          <div className="grid gap-6">
            {roadmap.steps.map((step, index) => (
              <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + index * 0.1 }} className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">{index + 1}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-slate-800 mb-2">{step.phase}</h3>
                    <p className="text-blue-600 font-medium mb-4">Duration: {step.duration}</p>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Target className="w-4 h-4" />Skills to Develop</h4>
                        <ul className="space-y-1 text-sm text-slate-600">{step.skills.map((skill, idx) => <li key={idx} className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>{skill}</li>)}</ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><BookOpen className="w-4 h-4" />Learning Resources</h4>
                        <ul className="space-y-1 text-sm text-slate-600">{step.resources.map((resource, idx) => <li key={idx} className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0"></span>{resource}</li>)}</ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Briefcase className="w-4 h-4" />Key Milestones</h4>
                        <ul className="space-y-1 text-sm text-slate-600">{step.milestones.map((milestone, idx) => <li key={idx} className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2 flex-shrink-0"></span>{milestone}</li>)}</ul>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default CareerRoadmap;
