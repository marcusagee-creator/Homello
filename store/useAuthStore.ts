import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { Href, router } from "expo-router";
import { User } from "@/lib/graphql/graphql.schema";
import { queryClient } from "@/lib/queryClient";

interface AuthState {
  token: string | null;
  user: User | null;
  userId: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  setAuth: (token: string | null, user: User, isAuthenticated?: boolean) => void;
  setGuest: () => void;
  logout: ({}: { redirect?: boolean }) => void;
  logoutGuest: ({}:{redirectUrl?: Href}) => void;
  updateUser: (user: Partial<User>) => void;
  resetToken: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      userId: null,
      isAuthenticated: false,
      isGuest: false,

      setAuth: (token, user, isAuthenticated = true) =>
        set((state) => ({
          token,
          ...(user === undefined ? { user: state.user } : { user }),
          userId: user?.id ?? null,
          isAuthenticated,
          isGuest: false,
        })),
      setGuest: () => set({ isGuest: true, isAuthenticated: false, token: null, user: null, userId: null }),
      logout: ({ redirect = true }: { redirect?: boolean }) => {
        queryClient.clear();
        const apolloClient = require("@/lib/ApolloClient").default;
        apolloClient.clearStore();
        set({ token: null, user: null, userId: null, isAuthenticated: false, isGuest: false });
        if (redirect) {
          router.replace("/(auth)");
        }
      },
      logoutGuest: ({redirectUrl}) => {
        queryClient.clear();
        const apolloClient = require("@/lib/ApolloClient").default;
        apolloClient.clearStore();
        set({ token: null, user: null, userId: null, isAuthenticated: false, isGuest: false });
        if (redirectUrl) {
          router.replace(redirectUrl);
        }
      },
      resetToken: () => set({ token: null, userId: null }),
      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
