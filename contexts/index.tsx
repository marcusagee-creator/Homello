import { Role, User, UserPreferences } from "@/lib/graphql/graphql.schema";
import { userAuthService } from "@/lib/services/userAuthService";
import { useAuthStore, useNetworkStore } from "@/store";
import React, { createContext, useContext, ReactNode, useEffect } from "react";

interface AppContextType {
  user: User | null;
  isLoading: boolean;
  refreshUser: (args: { load?: boolean }) => Promise<void>;
  setAllowRedirect: React.Dispatch<React.SetStateAction<boolean>>;
  allowRedirect: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useUser = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useUser must be used within an AppProvider");
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const { user, token, updateUser, logout } = useAuthStore();
  const [isLoading, setIsLoading] = React.useState(false);
  const [allowRedirect, setAllowRedirect] = React.useState<boolean>(true);
  const isOnline = useNetworkStore((state) => state.isOnline);


  const refreshUser = async ({
    load = true,
    newToken,
  }: {
    load?: boolean;
    newToken?: string;
  }) => {
    if (!token && !newToken) return;

    try {
      if (load) setIsLoading(true);
      const response = await userAuthService.getCurrentUser(user?.id || "");

      if (response.success && response.data) {
        const { roles, preferences, ...rest } = response.data as User;

        const filteredRoles =
          roles?.filter((role): role is Role => role !== null) ?? [];

        const filteredPreferences: UserPreferences = {
          ...preferences,
          propertyType:
            preferences?.propertyType?.filter(
              (pt): pt is string => pt !== null,
            ) ?? [],
          currentLocation: preferences?.currentLocation
            ? {
                lat: preferences.currentLocation.lat ?? null,
                lng: preferences.currentLocation.lng ?? null,
              }
            : null,
        };

        updateUser({
          ...rest,
          roles: filteredRoles,
          preferences: filteredPreferences,
        });
      } else if (!response.success && response.error) {
        const errorMessage =
          typeof response.error === "string"
            ? response.error
            : response.error?.message || "";

        if (errorMessage.toLowerCase().includes("invalid or expired token")) {
          logout({ redirect: true });
        }
      }
    } catch (error: any) {
      const errorMessage = error?.message || "";
      if (errorMessage.toLowerCase().includes("invalid or expired token")) {
        logout({ redirect: true });
      }
      console.log("Failed to fetch current user:", error);
    } finally {
      if (load) setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token && isOnline) {
      refreshUser({ load: user ? false : true });
    }
  }, [token, isOnline]);

  return (
    <AppContext.Provider
      value={{
        user,
        isLoading,
        refreshUser,
        setAllowRedirect,
        allowRedirect,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
