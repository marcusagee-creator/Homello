import { create } from "zustand";

interface NotificationState {
  expoPushToken: string | null;
  setExpoPushToken: (token: string | null) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  expoPushToken: null,
  setExpoPushToken: (token) => set({ expoPushToken: token }),
}));
