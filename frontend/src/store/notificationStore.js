import { create } from 'zustand'

export const useNotificationStore = create((set) => ({
  notifications: [],
  unread: 0,
  setNotifications: (notifications, unread) => set({ notifications, unread }),
  addNotification: (n) => set((s) => ({ notifications: [n, ...s.notifications], unread: s.unread + 1 })),
  markRead: (id) => set((s) => ({
    notifications: s.notifications.map(n => n.id === id ? { ...n, is_read: 1 } : n),
    unread: Math.max(0, s.unread - 1),
  })),
}))
