import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { 
  Copy, Download, Check, Sparkles, AlertCircle, ChevronLeft,
  Briefcase, CheckCircle2, XCircle, FileText, Settings, PlayCircle
} from 'lucide-react';

const ProposalGenerator = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const matchId = searchParams.get('match');

  const [matchData, setMatchData] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  
  // Workspace states
  const [selectedTone, setSelectedTone] = useState('professional'); // short, detailed, professional, friendly
  const [editedText, setEditedText] = useState('');
  const [copied, setCopied] = useState(false);

  // Status tracker states
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchProposalData = async () => {
    if (!matchId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      // 1. Get Match Info
      const matchRes = await api.get(`/projects/${matchId}`);
      setMatchData(matchRes.data);

      // 2. Check if proposal already exists
      const proposalsRes = await api.get('/proposals');
      const found = proposalsRes.data.find(p => p.match_id === matchId);
      if (found) {
        setProposal(found);
        setSelectedTone(found.selected_tone || 'professional');
        setEditedText(found[`${found.selected_tone || 'professional'}_proposal`]);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load project match details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposalData();
  }, [matchId]);

  // Sync edited text when tone tab shifts
  useEffect(() => {
    if (proposal) {
      setEditedText(proposal[`${selectedTone}_proposal`]);
    }
  }, [selectedTone, proposal]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await api.post('/proposals', {
        match_id: matchId,
        tone: selectedTone
      });
      setProposal(res.data);
      setEditedText(res.data[`${selectedTone}_proposal`]);
    } catch (err) {
      setError(err.response?.data?.detail || 'AI Proposal generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([editedText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Proposal_${matchData?.project_details.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!proposal) return;
    setUpdatingStatus(true);
    try {
      const res = await api.put(`/proposals/${proposal.id}/status`, {
        status: newStatus,
        selected_tone: selectedTone
      });
      setProposal(res.data);
    } catch (err) {
      console.error('Failed to update bid status', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-white/5 rounded-lg"></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-96 bg-white/5 rounded-2xl"></div>
          <div className="lg:col-span-8 h-96 bg-white/5 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!matchId) {
    return (
      <div className="h-96 flex flex-col justify-center items-center text-center p-6 glass-panel rounded-2xl">
        <AlertCircle className="h-12 w-12 text-glassSub opacity-35 mb-3" />
        <h3 className="text-sm font-bold text-white">No Match Parameter Specified</h3>
        <p className="text-xs text-glassSub max-w-sm mt-1 mb-4">
          Please select a project match to generate pitches.
        </p>
        <button onClick={() => navigate('/projects')} className="glass-btn-primary text-xs">
          Explore Projects
        </button>
      </div>
    );
  }

  const tones = [
    { id: 'professional', label: '👔 Professional' },
    { id: 'friendly', label: '👋 Friendly' },
    { id: 'short', label: '⚡ Short / Bulleted' },
    { id: 'detailed', label: '📄 Detailed / Comprehensive' },
  ];

  const statusOptions = [
    { value: 'draft', label: 'Draft', color: 'bg-white/5 text-glassText border-white/10' },
    { value: 'submitted', label: 'Bidded / Submitted', color: 'bg-indigo-600/10 text-indigo-400 border-indigo-500/20' },
    { value: 'approved', label: 'Approved / Hired', color: 'bg-emerald-600/10 text-emerald-400 border-emerald-500/20' },
    { value: 'rejected', label: 'Rejected / Not Hired', color: 'bg-red-600/10 text-red-400 border-red-500/20' },
    { value: 'delivered', label: 'Delivered / Done', color: 'bg-blue-600/10 text-blue-400 border-blue-500/20' }
  ];

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button 
        onClick={() => navigate('/projects')}
        className="flex items-center gap-1.5 text-xs text-glassSub hover:text-white transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        <span>Back to Projects list</span>
      </button>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: project profile info card (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <GlassCard className="space-y-4">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Project Focus</h3>
            <div>
              <h2 className="text-md font-bold text-white">{matchData?.project_details.title}</h2>
              <span className="inline-block bg-white/5 text-glassSub text-[10px] px-2 py-0.5 rounded-full mt-2">
                Source: {matchData?.project_details.source}
              </span>
            </div>
            
            <div className="pt-2 border-t border-white/5 text-xs space-y-3">
              <div className="flex justify-between">
                <span className="text-glassSub">Platform Budget:</span>
                <span className="text-emerald-400 font-bold">${matchData?.project_details.budget}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-glassSub">Match Relevance:</span>
                <span className="text-indigo-400 font-bold">{matchData?.match_score}%</span>
              </div>
            </div>

            {proposal && (
              <div className="pt-4 border-t border-white/5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-glassSub font-semibold">Bid Status Tracker:</span>
                  {updatingStatus && <span className="text-[10px] text-indigo-400 animate-pulse">updating...</span>}
                </div>
                
                {/* Status Dropdown */}
                <div className="grid grid-cols-1 gap-2">
                  {statusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleStatusUpdate(opt.value)}
                      disabled={updatingStatus}
                      className={`text-left px-3 py-2 text-xs font-semibold rounded-xl border transition-all flex justify-between items-center ${
                        proposal.status === opt.value
                          ? `${opt.color.replace('/10', '/30')} border-indigo-500 shadow-sm scale-[1.01]`
                          : 'bg-white/5 text-glassSub hover:bg-white/10 border-white/5'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {proposal.status === opt.value && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>
        </div>

        {/* Right column: workspace comparison / generation (8 cols) */}
        <div className="lg:col-span-8">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!proposal ? (
            <GlassCard className="text-center py-16 space-y-6">
              <div className="inline-flex bg-indigo-600/10 p-4 rounded-full border border-indigo-500/20">
                <Sparkles className="h-10 w-10 text-indigo-400 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-white">Generate Custom AI Proposals</h2>
                <p className="text-xs text-glassSub max-w-md mx-auto">
                  Our Match Agent is ready. Click below to craft four tailored pitch formats (Short, Friendly, Detailed, and Professional) using Gemini AI.
                </p>
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="glass-btn-primary text-xs flex items-center gap-2 mx-auto"
              >
                <PlayCircle className="h-4 w-4" />
                <span>{generating ? 'Gemini Writing pitches...' : 'Generate Pitch Letters'}</span>
              </button>
            </GlassCard>
          ) : (
            <div className="space-y-4">
              {/* Tabs for Proposal selection */}
              <div className="flex flex-wrap gap-2 border-b border-white/5 pb-2">
                {tones.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTone(t.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedTone === t.id
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-glow'
                        : 'bg-white/5 text-glassSub hover:bg-white/10 hover:text-white border-white/5'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Workspace text area */}
              <GlassCard className="p-4 space-y-4">
                <div className="flex justify-between items-center text-xs border-b border-white/5 pb-3">
                  <span className="text-glassSub font-medium">Customize Pitch Letter:</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={editedText}
                  onChange={(e) => setEditedText(e.target.value)}
                  className="w-full h-96 bg-white/[0.02] border border-white/5 rounded-xl p-4 text-xs font-mono text-white leading-relaxed focus:outline-none focus:border-indigo-500/30 focus:bg-indigo-500/[0.01] transition-all resize-none"
                  placeholder="Paste profile resume context to regenerate pitch details..."
                />
              </GlassCard>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProposalGenerator;
