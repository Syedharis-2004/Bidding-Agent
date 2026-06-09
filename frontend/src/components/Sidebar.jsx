import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { 
  LayoutDashboard, 
  Briefcase, 
  Layers, 
  User, 
  Settings, 
  BarChart3, 
  LogOut,
  Sparkles
} from 'lucide-react';

const Sidebar = () => {
  const logout = useStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'Projects & Matches', icon: Briefcase },
    { to: '/tracker', label: 'Bids Tracker', icon: Layers },
    { to: '/profile', label: 'Freelancer Profile', icon: User },
    { to: '/settings', label: 'Agent Settings', icon: Settings },
    { to: '/analytics', label: 'Deep Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 glass-panel border-y-0 border-l-0 h-screen fixed top-0 left-0 flex flex-col justify-between py-6 z-20">
      {/* Brand logo & tagline */}
      <div className="px-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg shadow-glow">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-wider font-sans bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-indigo-400">
            BIDDE.AI
          </span>
        </div>
        <p className="text-[10px] text-indigo-400/80 font-semibold tracking-widest uppercase">
          Freelance AI Co-pilot
        </p>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-glow'
                    : 'text-glassSub hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout button at bottom */}
      <div className="px-4 border-t border-white/5 pt-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200 text-sm font-medium"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
