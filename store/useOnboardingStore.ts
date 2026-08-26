import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

type OnboardingState = {
  skippedScreens: string[];
  locationPermission: "allowed" | "skipped" | null;
  skipScreen: (screenId: string) => void;
  clearSkips: () => void;
  hasSkipped: (screenId: string) => boolean;
  setLocationPermission: (status: "allowed" | "skipped") => void;
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      skippedScreens: [],
      locationPermission: null,
      skipScreen: (screenId) =>
        set((state) => {
          if (state.skippedScreens.includes(screenId)) return state;
          return { skippedScreens: [...state.skippedScreens, screenId] };
        }),
      clearSkips: () => set({ skippedScreens: [] }),
      hasSkipped: (screenId) => get().skippedScreens.includes(screenId),
      setLocationPermission: (status) => set({ locationPermission: status }),
    }),
    {
      name: "onboarding-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
