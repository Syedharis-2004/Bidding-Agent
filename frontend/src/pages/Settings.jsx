import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import GlassCard from '../components/GlassCard';
import { Settings as SettingsIcon, AlertTriangle, Check, Shield } from 'lucide-react';

const Settings = () => {
  const { settings, updateSettings } = useStore();

  const [dailyLimit, setDailyLimit] = useState(10);
  const [matchThreshold, setMatchThreshold] = useState(70);
  const [budgetMin, setBudgetMin] = useState(0);
  const [budgetMax, setBudgetMax] = useState(5000);
  const [autoProposal, setAutoProposal] = useState(true);
  const [autoBidMode, setAutoBidMode] = useState(false);
  const [categories, setCategories] = useState([]);
  
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (settings) {
      setDailyLimit(settings.daily_bid_limit || 10);
      setMatchThreshold(settings.match_threshold || 70);
      setBudgetMin(settings.preferred_budget_min || 0);
      setBudgetMax(settings.preferred_budget_max || 5000);
      setAutoProposal(settings.auto_proposal_generation !== false);
      setAutoBidMode(!!settings.auto_bid_mode);
      setCategories(settings.preferred_categories || []);
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(false);

    const ok = await updateSettings({
      daily_bid_limit: parseInt(dailyLimit) || 10,
      match_threshold: parseInt(matchThreshold) || 70,
      preferred_budget_min: parseFloat(budgetMin) || 0,
      preferred_budget_max: parseFloat(budgetMax) || 100000,
      auto_proposal_generation: autoProposal,
      auto_bid_mode: autoBidMode,
      preferred_categories: categories
    });

    if (ok) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  const handleCategoryToggle = (cat) => {
    if (categories.includes(cat)) {
      setCategories(categories.filter(c => c !== cat));
    } else {
      setCategories([...categories, cat]);
    }
  };

  const availableCategories = [
    'Frontend Development',
    'Backend Development',
    'Full Stack Development',
    'Mobile App Development',
    'DevOps & Infrastructure',
    'AI & Machine Learning',
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-wider text-white">AI Agent Settings</h1>
        <p className="text-xs text-glassSub mt-1">Configure threshold limits and automation permissions for matching engine runs</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <GlassCard className="space-y-6">
          {success && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2">
              <Check className="h-4 w-4" />
              <span>Settings updated successfully!</span>
            </div>
          )}

          {/* Daily Limit & Threshold */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider">
                Daily Bid Limit
              </label>
              <input
                type="number"
                value={dailyLimit}
                onChange={(e) => setDailyLimit(e.target.value)}
                className="w-full glass-input"
                min="1"
                max="50"
              />
              <p className="text-[10px] text-glassSub">Maximum proposal runs bidded automatically per day.</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider">
                  Match Score Threshold
                </label>
                <span className="text-xs font-bold text-indigo-400">{matchThreshold}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                step="5"
                value={matchThreshold}
                onChange={(e) => setMatchThreshold(parseInt(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-2"
              />
              <p className="text-[10px] text-glassSub">Minimum AI match relevance required to trigger draft proposal.</p>
            </div>
          </div>

          {/* Budget Range */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider">
              Preferred Budget Range ($)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative">
                <input
                  type="number"
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(parseFloat(e.target.value) || 0)}
                  className="w-full glass-input text-xs"
                  placeholder="Min ($)"
                />
                <span className="absolute right-3.5 top-2.5 text-[10px] text-white/30 font-bold">MIN</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(parseFloat(e.target.value) || 0)}
                  className="w-full glass-input text-xs"
                  placeholder="Max ($)"
                />
                <span className="absolute right-3.5 top-2.5 text-[10px] text-white/30 font-bold">MAX</span>
              </div>
            </div>
          </div>

          {/* Categories select checklist */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider">
              Preferred Categories
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availableCategories.map((cat) => (
                <div
                  key={cat}
                  onClick={() => handleCategoryToggle(cat)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer select-none transition-all ${
                    categories.includes(cat)
                      ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/20'
                      : 'bg-white/[0.01] text-glassSub border-white/5 hover:bg-white/5'
                  }`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                    categories.includes(cat) ? 'bg-indigo-600 border-indigo-500' : 'border-white/20'
                  }`}>
                    {categories.includes(cat) && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <span className="text-xs font-semibold">{cat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Automations toggles */}
          <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Auto Proposal Generation</h3>
                <p className="text-[10px] text-glassSub mt-0.5">Automatically invoke Gemini to write proposal drafts when match threshold is met.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={autoProposal} 
                  onChange={(e) => setAutoProposal(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white/80 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Auto Bid Mode</h3>
                <p className="text-[10px] text-glassSub mt-0.5">Automatically mark proposals as bidded and submit immediately (disabled by default).</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={autoBidMode} 
                  onChange={(e) => setAutoBidMode(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white/80 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {autoBidMode && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-xl flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">WARNING: Auto Bidding Enabled</span>
                  <p className="text-[10px] text-amber-500/90 mt-1 leading-relaxed">
                    By enabling auto bidding, the agent will automatically flag bids as submitted. Please ensure your Gemini proposal settings align with the platform specifications.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-white/5 flex justify-end">
            <button type="submit" className="glass-btn-primary text-xs">
              Save Settings
            </button>
          </div>
        </GlassCard>
      </form>
    </div>
  );
};

export default Settings;
