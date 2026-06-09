import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  Briefcase, CheckSquare, Trophy, ShieldAlert,
  ArrowUpRight, Sparkles, Clock, CircleDot
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentMatches, setRecentMatches] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, matchesRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/projects?status=pending&min_score=75')
        ]);
        setData(statsRes.data);
        setRecentMatches(matchesRes.data.slice(0, 4));
      } catch (err) {
        console.error('Error fetching dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-white/5 rounded-lg mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1,2,3,4].map(n => <div key={n} className="h-32 bg-white/5 rounded-2xl"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-white/5 rounded-2xl"></div>
          <div className="h-80 bg-white/5 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Calculate percentages
  const winRate = data?.proposal_status_distribution.find(d => d.status === 'approved')?.count || 0;
  const submittedCount = data?.proposal_status_distribution.find(d => d.status === 'submitted')?.count || 0;
  const deliveredCount = data?.proposal_status_distribution.find(d => d.status === 'delivered')?.count || 0;
  
  const totalActedBids = winRate + submittedCount + deliveredCount + (data?.proposal_status_distribution.find(d => d.status === 'rejected')?.count || 0);
  const successRatio = totalActedBids > 0 ? Math.round(((winRate + deliveredCount) / totalActedBids) * 100) : 0;

  // Pie chart colors
  const COLORS = ['#6366F1', '#10B981', '#EF4444', '#F59E0B', '#3B82F6'];
  const pieData = data?.proposal_status_distribution
    .filter(item => item.count > 0)
    .map(item => ({
      name: item.status.toUpperCase(),
      value: item.count
    })) || [];

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wider text-white font-sans">Dashboard Hub</h1>
        <p className="text-xs text-glassSub mt-1">Real-time status metrics of your AI Agent copilot</p>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard hoverEffect={true} onClick={() => navigate('/projects')}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-glassSub uppercase tracking-wider">Discovered</p>
              <h3 className="text-2xl font-bold text-white mt-2">{data?.projects_found_total}</h3>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 text-[10px] text-indigo-400/80 flex items-center gap-1">
            <span>Scan running periodically</span>
          </div>
        </GlassCard>

        <GlassCard hoverEffect={true} onClick={() => navigate('/projects?status=approved')}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-glassSub uppercase tracking-wider">High Matches</p>
              <h3 className="text-2xl font-bold text-white mt-2">{data?.relevant_projects_total}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 text-[10px] text-emerald-400/80 flex items-center gap-1">
            <span>Avg Match Score: {data?.average_match_score}%</span>
          </div>
        </GlassCard>

        <GlassCard hoverEffect={true} onClick={() => navigate('/tracker')}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-glassSub uppercase tracking-wider">Win Ratio</p>
              <h3 className="text-2xl font-bold text-white mt-2">{successRatio}%</h3>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Trophy className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 text-[10px] text-glassSub flex items-center gap-2">
            <span className="text-emerald-400">{winRate} Won</span>
            <span>•</span>
            <span className="text-indigo-400">{deliveredCount} Delivered</span>
          </div>
        </GlassCard>

        <GlassCard hoverEffect={true} onClick={() => navigate('/settings')}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-glassSub uppercase tracking-wider">Bid Limit Usage</p>
              <h3 className="text-2xl font-bold text-white mt-2">
                {data?.bids_used_today} <span className="text-sm font-medium text-glassSub">/ {data?.daily_limit}</span>
              </h3>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
              <ShieldAlert className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-amber-400 h-full rounded-full" 
              style={{ width: `${Math.min((data?.bids_used_today / data?.daily_limit) * 100, 100)}%` }}
            />
          </div>
        </GlassCard>
      </div>

      {/* Main charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Chart */}
        <GlassCard className="lg:col-span-2">
          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider">Discovery Conversion Funnel</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.daily_activity} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDiscovered" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMatches" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <Tooltip contentStyle={{ background: '#111928', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="discovered" name="Discovered" stroke="#4F46E5" fillOpacity={1} fill="url(#colorDiscovered)" strokeWidth={2} />
                <Area type="monotone" dataKey="matches" name="Matched" stroke="#10B981" fillOpacity={1} fill="url(#colorMatches)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Status Distribution Pie Chart */}
        <GlassCard>
          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider">Submitted Bids outcomes</h3>
          <div className="h-72 flex flex-col justify-center items-center">
            {pieData.length === 0 ? (
              <div className="text-center text-xs text-glassSub py-12">
                <Clock className="h-8 w-8 text-glassSub mx-auto mb-2 opacity-50" />
                No submitted bids to track yet.
              </div>
            ) : (
              <>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#111928', border: '1px solid rgba(255,255,255,0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center text-[10px] mt-2">
                  {pieData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                      <span className="text-glassSub">{entry.name}: {entry.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Bottom Row - High Matches list */}
      <div className="grid grid-cols-1 gap-6">
        <GlassCard>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Highly Relevant Matches</h3>
            <button 
              onClick={() => navigate('/projects')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {recentMatches.length === 0 ? (
              <div className="text-center py-8 text-xs text-glassSub">
                No high-match projects found yet. Adjust settings or run job sync.
              </div>
            ) : (
              recentMatches.map((m) => (
                <div key={m.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-white/[0.01] px-2 rounded-xl transition-all duration-200">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="bg-indigo-500/10 text-indigo-400 text-xs font-semibold px-2 py-0.5 rounded-full">
                        {m.match_score}% Match
                      </span>
                      <span className="text-xs text-glassSub font-medium">{m.project_details.source}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{m.project_details.title}</h4>
                    <p className="text-xs text-glassSub line-clamp-1">{m.project_details.description}</p>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right">
                      <span className="text-sm font-bold text-emerald-400">${m.project_details.budget}</span>
                      <p className="text-[10px] text-glassSub mt-0.5">Budget</p>
                    </div>
                    <button
                      onClick={() => navigate(`/projects?active=${m.id}`)}
                      className="glass-btn-secondary px-4 py-2 text-xs"
                    >
                      Analyze Project
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Dashboard;
