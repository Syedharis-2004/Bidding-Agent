import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { 
  Briefcase, Send, CheckCircle2, XCircle, FileText, ArrowRight,
  TrendingUp, RefreshCw, AlertCircle, ChevronRight
} from 'lucide-react';

const BidsTracker = () => {
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [projectsMap, setProjectsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTrackerData = async () => {
    setLoading(true);
    try {
      // 1. Fetch proposals
      const propRes = await api.get('/proposals');
      const props = propRes.data.filter(p => p.status !== 'draft');
      setProposals(props);

      // 2. Fetch projects matching those proposals to join data
      if (props.length > 0) {
        const matchesRes = await api.get('/projects');
        const map = {};
        matchesRes.data.forEach(m => {
          map[m.project_id] = m.project_details;
        });
        setProjectsMap(map);
      }
    } catch (err) {
      console.error('Failed to load tracking data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackerData();
  }, []);

  const moveStatus = async (proposalId, nextStatus) => {
    setUpdatingId(proposalId);
    try {
      const res = await api.put(`/proposals/${proposalId}/status`, {
        status: nextStatus
      });
      // Update state locally
      setProposals(proposals.map(p => p.id === proposalId ? { ...p, status: nextStatus } : p));
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Define Lanes
  const lanes = [
    { id: 'submitted', title: 'Submitted / Bidded', color: 'border-indigo-500/20 text-indigo-400 bg-indigo-500/5' },
    { id: 'approved', title: 'Approved / Hired 🎉', color: 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5' },
    { id: 'rejected', title: 'Rejected / Declined 😞', color: 'border-red-500/20 text-red-400 bg-red-500/5' },
    { id: 'delivered', title: 'Delivered / Completed ✅', color: 'border-blue-500/20 text-blue-400 bg-blue-500/5' },
  ];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-white/5 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(n => <div key={n} className="h-96 bg-white/5 rounded-2xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-white">Bids Pipeline Tracker</h1>
          <p className="text-xs text-glassSub mt-1">Track proposal statuses, client hires, and deliverables</p>
        </div>
        <button 
          onClick={fetchTrackerData}
          className="flex items-center gap-1.5 text-xs text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 px-3.5 py-2 rounded-xl hover:bg-indigo-500/20 transition-all"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Grid of Lanes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
        {lanes.map((lane) => {
          const laneProps = proposals.filter(p => p.status === lane.id);
          return (
            <div key={lane.id} className="space-y-4">
              {/* Lane Header */}
              <div className={`p-4 rounded-2xl border ${lane.color} flex justify-between items-center`}>
                <span className="text-xs font-bold uppercase tracking-wider">{lane.title}</span>
                <span className="text-xs bg-white/10 font-bold px-2 py-0.5 rounded-full text-white">
                  {laneProps.length}
                </span>
              </div>

              {/* Lane Cards */}
              <div className="space-y-4 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
                {laneProps.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-white/5 rounded-2xl text-[10px] text-glassSub">
                    No active cards
                  </div>
                ) : (
                  laneProps.map((p) => {
                    const project = projectsMap[p.project_id];
                    return (
                      <div
                        key={p.id}
                        className="glass-panel p-4 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-200 shadow-md relative"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <span className="bg-white/5 text-indigo-300 text-[9px] px-2 py-0.5 rounded-full font-semibold">
                            {p.selected_tone?.toUpperCase()}
                          </span>
                          <span className="text-xs text-emerald-400 font-bold">
                            ${project?.budget || 'N/A'}
                          </span>
                        </div>
                        
                        <h4 className="text-xs font-bold text-white mt-3 line-clamp-1">
                          {project?.title || 'Unknown Title'}
                        </h4>
                        
                        <p className="text-[10px] text-glassSub mt-1 line-clamp-2">
                          {project?.description || 'No description available'}
                        </p>

                        <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center">
                          <span className="text-[9px] text-white/30">
                            {new Date(p.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                          
                          {/* Shifting Buttons */}
                          <div className="flex gap-1.5">
                            {updatingId === p.id ? (
                              <span className="text-[9px] text-indigo-400 animate-pulse">updating...</span>
                            ) : (
                              <>
                                {lane.id === 'submitted' && (
                                  <>
                                    <button
                                      onClick={() => moveStatus(p.id, 'rejected')}
                                      className="p-1 text-red-400 hover:bg-red-500/10 rounded border border-red-500/10"
                                      title="Reject bid"
                                    >
                                      <XCircle className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => moveStatus(p.id, 'approved')}
                                      className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded border border-emerald-500/10"
                                      title="Mark Approved / Won"
                                    >
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                )}

                                {lane.id === 'approved' && (
                                  <button
                                    onClick={() => moveStatus(p.id, 'delivered')}
                                    className="p-1 text-blue-400 hover:bg-blue-500/10 rounded border border-blue-500/10 flex items-center gap-1 text-[9px] font-semibold"
                                    title="Mark Delivered / Completed"
                                  >
                                    <span>Deliver</span>
                                    <ChevronRight className="h-3 w-3" />
                                  </button>
                                )}

                                {lane.id === 'rejected' && (
                                  <button
                                    onClick={() => moveStatus(p.id, 'submitted')}
                                    className="p-1 text-glassSub hover:bg-white/10 rounded border border-white/5"
                                    title="Re-open bid"
                                  >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BidsTracker;
