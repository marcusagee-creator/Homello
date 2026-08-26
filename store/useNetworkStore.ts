import { create } from "zustand";

interface NetworkState {
  isOnline: boolean;
  setIsOnline: (isOnline: boolean) => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  isOnline: true, // Default to true to avoid flashing banner on start
  setIsOnline: (isOnline) => set({ isOnline }),
}));
