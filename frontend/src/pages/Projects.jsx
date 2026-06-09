import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { 
  Search, SlidersHorizontal, Eye, Trash2, Send,
  ThumbsUp, ThumbsDown, CheckCircle, HelpCircle, ExternalLink
} from 'lucide-react';

const Projects = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeParam = searchParams.get('active');

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMatch, setActiveMatch] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [minScore, setMinScore] = useState(60);
  const [minBudget, setMinBudget] = useState(0);
  const [category, setCategory] = useState('');
  
  // Feedback states
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/projects?min_score=${minScore}&min_budget=${minBudget}&category=${category}`);
      setMatches(res.data);
      
      // Select first match or matched from URL
      if (res.data.length > 0) {
        if (activeParam) {
          const found = res.data.find(m => m.id === activeParam);
          setActiveMatch(found || res.data[0]);
        } else {
          setActiveMatch(res.data[0]);
        }
      } else {
        setActiveMatch(null);
      }
    } catch (err) {
      console.error('Error fetching matches', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [minScore, minBudget, category]);

  const selectMatch = (match) => {
    setActiveMatch(match);
    setFeedbackSent(false);
  };

  const handleArchive = async (id) => {
    try {
      await api.put(`/projects/${id}/status?status=archived`);
      setMatches(matches.filter(m => m.id !== id));
      if (activeMatch?.id === id) {
        setActiveMatch(matches.find(m => m.id !== id) || null);
      }
    } catch (err) {
      console.error('Failed to archive project', err);
    }
  };

  const handleFeedback = async (relevance) => {
    if (!activeMatch) return;
    setSubmittingFeedback(true);
    try {
      await api.post('/feedback', {
        match_id: activeMatch.id,
        relevance: relevance,
        comments: relevance === 'relevant' ? 'Approved through search' : 'Disliked'
      });
      setFeedbackSent(true);
      if (relevance === 'not_relevant') {
        // Remove from list if not relevant
        setMatches(matches.filter(m => m.id !== activeMatch.id));
        setActiveMatch(matches.find(m => m.id !== activeMatch.id) || null);
      } else {
        // Change status visually
        const updated = matches.map(m => m.id === activeMatch.id ? { ...m, status: 'approved' } : m);
        setMatches(updated);
      }
    } catch (err) {
      console.error('Feedback failed', err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const filteredMatches = matches.filter(m => {
    const titleMatch = m.project_details.title.toLowerCase().includes(searchTerm.toLowerCase());
    const descMatch = m.project_details.description.toLowerCase().includes(searchTerm.toLowerCase());
    return titleMatch || descMatch;
  });

  return (
    <div className="space-y-6">
      {/* Title & Filter Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-white">Discovered Projects</h1>
          <p className="text-xs text-glassSub mt-1">Explore matched opportunities and pitch AI-generated proposals</p>
        </div>
      </div>

      {/* Filter panel */}
      <GlassCard className="py-4 px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          {/* Search bar */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-glassSub uppercase tracking-wider">Search Keywords</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search title, skills..."
                className="w-full glass-input pl-9 py-2 text-xs"
              />
            </div>
          </div>

          {/* Min Match Score */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <label className="block text-[10px] font-bold text-glassSub uppercase tracking-wider">Min Match Score</label>
              <span className="text-xs text-indigo-400 font-bold">{minScore}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="95"
              step="5"
              value={minScore}
              onChange={(e) => setMinScore(parseInt(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Min Budget */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-glassSub uppercase tracking-wider">Min Budget ($)</label>
            <input
              type="number"
              value={minBudget}
              onChange={(e) => setMinBudget(parseFloat(e.target.value) || 0)}
              className="w-full glass-input py-2 text-xs"
              placeholder="Min budget"
            />
          </div>

          {/* Category Filter */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-glassSub uppercase tracking-wider">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full glass-input py-2 text-xs bg-darkBg"
            >
              <option value="">All Categories</option>
              <option value="frontend">Frontend</option>
              <option value="backend">Backend</option>
              <option value="full stack">Full Stack</option>
              <option value="mobile">Mobile App</option>
              <option value="devops">DevOps & Cloud</option>
              <option value="ai">AI / Data Science</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: List (4 columns on lg) */}
        <div className="lg:col-span-5 space-y-4 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
          {loading ? (
            [1, 2, 3].map(n => (
              <div key={n} className="h-28 bg-white/5 rounded-2xl animate-pulse"></div>
            ))
          ) : filteredMatches.length === 0 ? (
            <div className="text-center py-12 text-xs text-glassSub">
              No matching projects found. Adjust filters to broaden your search.
            </div>
          ) : (
            filteredMatches.map((m) => (
              <div
                key={m.id}
                onClick={() => selectMatch(m)}
                className={`p-4 rounded-2xl glass-panel cursor-pointer transition-all duration-200 ${
                  activeMatch?.id === m.id
                    ? 'border-indigo-500/50 shadow-glow bg-indigo-500/5'
                    : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    m.match_score >= 80 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  }`}>
                    {m.match_score}% Match
                  </span>
                  <span className="text-xs text-emerald-400 font-bold">${m.project_details.budget}</span>
                </div>
                <h3 className="text-sm font-bold text-white mt-2 line-clamp-1">{m.project_details.title}</h3>
                <p className="text-xs text-glassSub line-clamp-2 mt-1">{m.project_details.description}</p>
                <div className="flex justify-between items-center mt-3 pt-2 border-t border-white/5">
                  <span className="text-[10px] text-glassSub">{m.project_details.source}</span>
                  <span className="text-[9px] text-white/40">
                    {new Date(m.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Side: Detailed analysis (7 columns on lg) */}
        <div className="lg:col-span-7">
          {activeMatch ? (
            <GlassCard className="space-y-6">
              {/* Top Header of detail */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full font-semibold">
                      {activeMatch.match_score}% Match
                    </span>
                    {activeMatch.status === 'approved' && (
                      <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-semibold">
                        User Approved
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-white mt-2">{activeMatch.project_details.title}</h2>
                  <p className="text-xs text-glassSub mt-1">
                    Platform: <span className="text-white font-medium">{activeMatch.project_details.source}</span> | Budget:{' '}
                    <span className="text-emerald-400 font-bold">${activeMatch.project_details.budget}</span>
                  </p>
                </div>
                <a
                  href={activeMatch.project_details.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold select-none bg-white/5 border border-white/10 px-3 py-2 rounded-xl transition-all"
                >
                  <span>Open Job</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Job Description</h3>
                <p className="text-xs text-glassSub leading-relaxed whitespace-pre-line bg-white/5 p-4 rounded-2xl max-h-48 overflow-y-auto">
                  {activeMatch.project_details.description}
                </p>
              </div>

              {/* AI Matching Analysis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Aligned Strengths</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {activeMatch.strengths.map((str, idx) => (
                      <span key={idx} className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-xl">
                        {str}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Missing Skills / Gaps</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {activeMatch.missing_skills.map((miss, idx) => (
                      <span key={idx} className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-xl">
                        {miss}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Match Explanation */}
              <div className="space-y-2 bg-indigo-500/5 border border-indigo-500/15 p-4 rounded-2xl">
                <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">AI Match Explanation</h3>
                <p className="text-xs text-indigo-100/90 leading-relaxed font-sans">{activeMatch.explanation}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-white/5">
                {/* Learning Feedback */}
                <div className="flex items-center gap-3">
                  <span className="text-xs text-glassSub font-medium">Relevance:</span>
                  {feedbackSent ? (
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      Feedback logged
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => handleFeedback('relevant')}
                        disabled={submittingFeedback}
                        className="p-2.5 bg-emerald-600/10 hover:bg-emerald-600/25 border border-emerald-500/20 rounded-xl text-emerald-400 transition-all hover:scale-105 active:scale-95"
                        title="Mark as Relevant"
                      >
                        <ThumbsUp className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleFeedback('not_relevant')}
                        disabled={submittingFeedback}
                        className="p-2.5 bg-red-600/10 hover:bg-red-600/25 border border-red-500/20 rounded-xl text-red-400 transition-all hover:scale-105 active:scale-95"
                        title="Mark as Not Relevant"
                      >
                        <ThumbsDown className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Main page actions */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => handleArchive(activeMatch.id)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 px-4 py-2.5 rounded-xl transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Archive</span>
                  </button>
                  <button
                    onClick={() => navigate(`/proposals?match=${activeMatch.id}`)}
                    className="flex-1 sm:flex-none glass-btn-primary flex items-center justify-center gap-1.5 text-xs py-2.5"
                  >
                    <Send className="h-4 w-4" />
                    <span>Generate Proposal</span>
                  </button>
                </div>
              </div>
            </GlassCard>
          ) : (
            <div className="h-96 flex flex-col justify-center items-center glass-panel rounded-2xl text-center p-6">
              <HelpCircle className="h-12 w-12 text-glassSub opacity-30 mb-3" />
              <h3 className="text-sm font-bold text-white">No Project Selected</h3>
              <p className="text-xs text-glassSub max-w-sm mt-1">
                Select a project match from the left list to view detailed AI analysis and generate bids.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Projects;
