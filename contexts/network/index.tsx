import React, { useEffect } from "react";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { useNetworkStore } from "@/store/useNetworkStore";
import { onlineManager } from "@tanstack/react-query";

export const NetworkProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const setIsOnline = useNetworkStore((state) => state.setIsOnline);

  useEffect(() => {
    // 0. Initial check
    NetInfo.fetch().then((state: NetInfoState) => {
      const isOnline = !!(
        state.isConnected && state.isInternetReachable !== false
      );
      setIsOnline(isOnline);
    });

    // 1. Initial configuration for React Query
    onlineManager.setEventListener((setOnline) => {
      return NetInfo.addEventListener((state: NetInfoState) => {
        const isOnline = !!(
          state.isConnected && state.isInternetReachable !== false
        );
        setOnline(isOnline);
        setIsOnline(isOnline);
      });
    });

    // 2. Regular listener for general app usage (redundant with onlineManager listener but kept for clarity or if onlineManager is disabled)
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const isOnline = !!(
        state.isConnected && state.isInternetReachable !== false
      );
      setIsOnline(isOnline);
    });

    return () => unsubscribe();
  }, [setIsOnline]);

  return <>{children}</>;
};
