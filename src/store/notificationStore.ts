// ──────────────────────────────────────────
// Notification Store (Zustand)
// ──────────────────────────────────────────
import { create } from 'zustand';
import { notificationService } from '../services/notificationService';
import { Notification } from '../types';

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  // Actions
  fetchNotifications: (userId: string) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  refreshUnreadCount: (userId: string) => Promise<void>;
  reset: () => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,

  fetchNotifications: async (userId) => {
    set({ loading: true });
    try {
      const notifications = await notificationService.getUserNotifications(userId);
      const unreadCount = notifications.filter(n => !n.is_read).length;
      set({ notifications, unreadCount });
    } finally {
      set({ loading: false });
    }
  },

  markAsRead: async (notificationId) => {
    await notificationService.markAsRead(notificationId);
    set(state => ({
      notifications: state.notifications.map(n =>
        n.id === notificationId ? { ...n, is_read: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));
  },

  markAllAsRead: async (userId) => {
    await notificationService.markAllAsRead(userId);
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, is_read: true })),
      unreadCount: 0,
    }));
  },

  refreshUnreadCount: async (userId) => {
    const count = await notificationService.getUnreadCount(userId);
    set({ unreadCount: count });
  },

  reset: () => set({ notifications: [], unreadCount: 0 }),
}));
