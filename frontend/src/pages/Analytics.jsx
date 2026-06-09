import React, { useEffect, useState } from 'react';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import { 
  Activity, Star, ClipboardCheck, CheckSquare, 
  HelpCircle, TrendingUp
} from 'lucide-react';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics/dashboard');
        setData(res.data);
      } catch (err) {
        console.error('Error fetching analytics metrics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-white/5 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-white/5 rounded-2xl"></div>
          <div className="h-80 bg-white/5 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Bar colors
  const barColors = ['#818CF8', '#6366F1', '#4F46E5', '#4338CA', '#3730A3'];

  // Conversion calculations
  const approved = data?.proposal_status_distribution.find(d => d.status === 'approved')?.count || 0;
  const submitted = data?.proposal_status_distribution.find(d => d.status === 'submitted')?.count || 0;
  const rejected = data?.proposal_status_distribution.find(d => d.status === 'rejected')?.count || 0;
  const delivered = data?.proposal_status_distribution.find(d => d.status === 'delivered')?.count || 0;
  
  const totalBids = approved + submitted + rejected + delivered;
  const successRatio = totalBids > 0 ? Math.round(((approved + delivered) / totalBids) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-wider text-white">Deep Analytics Reports</h1>
        <p className="text-xs text-glassSub mt-1">Deep-dive charting on discovery conversions, win distributions, and match profiles</p>
      </div>

      {/* Analytics stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard>
          <div className="flex gap-4 items-center">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-glassSub uppercase tracking-wider">Total Active Bids</p>
              <h3 className="text-xl font-bold text-white mt-1">{totalBids}</h3>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex gap-4 items-center">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-glassSub uppercase tracking-wider">Hires / Approved</p>
              <h3 className="text-xl font-bold text-white mt-1">{approved}</h3>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex gap-4 items-center">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-glassSub uppercase tracking-wider">Delivered Works</p>
              <h3 className="text-xl font-bold text-white mt-1">{delivered}</h3>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex gap-4 items-center">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-glassSub uppercase tracking-wider">Bid Win Rate</p>
              <h3 className="text-xl font-bold text-white mt-1">{successRatio}%</h3>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Chart grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Match score distribution */}
        <GlassCard>
          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider">Match Score Distribution</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.match_distribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="range" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <Tooltip contentStyle={{ background: '#111928', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {data?.match_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Proposals outcomes */}
        <GlassCard>
          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider">Bids Pipeline Metrics</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.proposal_status_distribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="status" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <Tooltip contentStyle={{ background: '#111928', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Bar dataKey="count" fill="#4F46E5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Analytics;
