import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useStore } from '../store/useStore';

const MainLayout = () => {
  const { fetchUser, fetchProfile, fetchSettings, fetchNotifications } = useStore();

  useEffect(() => {
    // Initial data hydration
    fetchUser();
    fetchProfile();
    fetchSettings();
    fetchNotifications();

    // Start background polling for notifications every 30s
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-darkBg text-glassText">
      <Sidebar />
      <div className="pl-64 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pt-20 px-8 pb-10 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
