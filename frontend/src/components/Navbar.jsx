import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { Bell, RefreshCw, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import api from '../services/api';

const Navbar = () => {
  const { 
    user, 
    notifications, 
    unreadNotificationsCount, 
    fetchNotifications, 
    markNotificationRead, 
    markAllNotificationsRead 
  } = useStore();

  const [isOpen, setIsOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    // Close dropdown on click outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const triggerSync = async () => {
    setSyncing(true);
    setSyncMessage('Starting discovery scan...');
    try {
      await api.post('/projects/trigger-discovery');
      setSyncMessage('Scan triggered! Running matches.');
      setTimeout(() => {
        setSyncMessage('');
        fetchNotifications();
      }, 3000);
    } catch (err) {
      setSyncMessage('Sync failed.');
      setTimeout(() => setSyncMessage(''), 2000);
    } finally {
      setSyncing(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'high_match':
        return <CheckCircle className="h-4 w-4 text-emerald-400" />;
      case 'limit_reached':
        return <AlertTriangle className="h-4 w-4 text-amber-400" />;
      default:
        return <Info className="h-4 w-4 text-indigo-400" />;
    }
  };

  return (
    <header className="h-16 border-b border-white/5 bg-darkBg/60 backdrop-blur-md fixed top-0 right-0 left-64 flex items-center justify-between px-8 z-10">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-bold font-sans text-white">
          Welcome back, <span className="text-indigo-400">{user?.email?.split('@')[0]}</span>
        </h2>
        {syncMessage && (
          <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full animate-pulse">
            {syncMessage}
          </span>
        )}
      </div>

      <div className="flex items-center gap-6">
        {/* Sync Trigger button */}
        <button
          onClick={triggerSync}
          disabled={syncing}
          className="flex items-center gap-2 text-xs font-semibold bg-white/5 border border-white/10 hover:bg-white/10 hover:border-indigo-500/30 px-3 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin text-indigo-400' : ''}`} />
          <span>Sync Jobs</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-indigo-500/30 transition-all duration-200 relative"
          >
            <Bell className="h-4 w-4 text-glassText" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-bounce">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-3 w-80 glass-panel rounded-2xl overflow-hidden shadow-2xl z-30">
              <div className="px-4 py-3 border-b border-white/5 flex justify-between items-center bg-white/5">
                <span className="text-xs font-bold">Notifications</span>
                {unreadNotificationsCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-glassSub">
                    No new alerts
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-3 text-xs flex gap-3 transition-colors cursor-pointer ${
                        n.is_read ? 'hover:bg-white/5' : 'bg-indigo-500/5 hover:bg-indigo-500/10'
                      }`}
                    >
                      <div className="mt-0.5">{getIcon(n.type)}</div>
                      <div className="flex-1">
                        <p className={`mb-1 ${n.is_read ? 'text-glassSub' : 'text-white font-medium'}`}>
                          {n.message}
                        </p>
                        <span className="text-[9px] text-white/40">
                          {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
