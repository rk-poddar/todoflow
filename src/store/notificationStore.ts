import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationStore = {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
};

const useNotificationStore = create<NotificationStore>()(
  persist(
    (set) => ({
      enabled: false,
      setEnabled: (enabled) => set({ enabled }),
    }),
    {
      name: 'notification-storage',
    }
  )
);

export { useNotificationStore };
