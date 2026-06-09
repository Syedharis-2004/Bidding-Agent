import { create } from 'zustand';
import api from '../services/api';

export const useStore = create((set, get) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('access_token'),
  profile: null,
  settings: null,
  notifications: [],
  unreadNotificationsCount: 0,
  loading: false,
  error: null,

  // Actions
  setError: (err) => set({ error: err }),
  clearError: () => set({ error: null }),

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data;
      localStorage.setItem('access_token', access_token);
      set({ isAuthenticated: true });
      await get().fetchUser();
      await get().fetchProfile();
      await get().fetchSettings();
      await get().fetchNotifications();
      set({ loading: false });
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Login failed. Please try again.';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  register: async (email, password) => {
    set({ loading: true, error: null });
    try {
      await api.post('/auth/register', { email, password });
      set({ loading: false });
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Registration failed.';
      set({ error: errMsg, loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('access_token');
    set({
      user: null,
      isAuthenticated: false,
      profile: null,
      settings: null,
      notifications: [],
      unreadNotificationsCount: 0
    });
  },

  fetchUser: async () => {
    try {
      const res = await api.get('/auth/me');
      set({ user: res.data });
    } catch (err) {
      get().logout();
    }
  },

  fetchProfile: async () => {
    try {
      const res = await api.get('/profile');
      set({ profile: res.data });
    } catch (err) {
      console.error('Error fetching profile', err);
    }
  },

  updateProfile: async (profileData) => {
    try {
      const res = await api.put('/profile', profileData);
      set({ profile: res.data });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.detail || 'Failed to update profile' });
      return false;
    }
  },

  uploadResume: async (file) => {
    set({ loading: true });
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/profile/resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      set({ profile: res.data, loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.detail || 'Resume upload failed', loading: false });
      return false;
    }
  },

  fetchSettings: async () => {
    try {
      const res = await api.get('/settings');
      set({ settings: res.data });
    } catch (err) {
      console.error('Error fetching settings', err);
    }
  },

  updateSettings: async (settingsData) => {
    try {
      const res = await api.put('/settings', settingsData);
      set({ settings: res.data });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.detail || 'Failed to update settings' });
      return false;
    }
  },

  fetchNotifications: async () => {
    try {
      const res = await api.get('/notifications');
      const notifications = res.data;
      const unreadCount = notifications.filter(n => !n.is_read).length;
      set({ notifications, unreadNotificationsCount: unreadCount });
    } catch (err) {
      console.error('Error fetching notifications', err);
    }
  },

  markNotificationRead: async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      const updated = get().notifications.map(n => 
        n.id === id ? { ...n, is_read: true } : n
      );
      const unreadCount = updated.filter(n => !n.is_read).length;
      set({ notifications: updated, unreadNotificationsCount: unreadCount });
    } catch (err) {
      console.error('Error marking notification read', err);
    }
  },

  markAllNotificationsRead: async () => {
    try {
      await api.put('/notifications/read-all');
      const updated = get().notifications.map(n => ({ ...n, is_read: true }));
      set({ notifications: updated, unreadNotificationsCount: 0 });
    } catch (err) {
      console.error('Error marking all read', err);
    }
  }
}));

// Handle token expiration events
if (typeof window !== 'undefined') {
  window.addEventListener('auth_logout', () => {
    useStore.getState().logout();
  });
}
