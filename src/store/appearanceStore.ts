import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppearanceStore {
  animations: boolean;
  compactMode: boolean;
  setAnimations: (enabled: boolean) => void;
  setCompactMode: (enabled: boolean) => void;
}

export const useAppearanceStore = create<AppearanceStore>()(
  persist(
    (set) => ({
      animations: true, // Default to true
      compactMode: false, // Default to false
      setAnimations: (enabled) => set({ animations: enabled }),
      setCompactMode: (enabled) => set({ compactMode: enabled }),
    }),
    {
      name: 'appearance-storage',
    }
  )
); 