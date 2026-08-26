import React from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { SettingModalProvider } from "./model-settings";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppProvider } from ".";
import { MessageingProvider } from "./messaging";
import AuthGuard from "@/utils/route-guard/AuthGuard";
import PendingInviteBootstrap from "@/components/PendingInviteBootstrap";
import { QueryClientProvider } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/utils/toastConfig";
import { NotificationProvider } from "./notifications";
import { NetworkProvider } from "./network";
import { queryClient } from "@/lib/queryClient";

export const Providers: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      <NetworkProvider>
        <SafeAreaProvider>
          <KeyboardProvider>
            <GestureHandlerRootView>
              <SettingModalProvider>
                <AppProvider>
                  <NotificationProvider>
                    <MessageingProvider>
                      <AuthGuard>
                        <PendingInviteBootstrap />
                        <BottomSheetModalProvider>
                          {children}
                          <Toast config={toastConfig} />
                        </BottomSheetModalProvider>
                      </AuthGuard>
                    </MessageingProvider>
                  </NotificationProvider>
                </AppProvider>
              </SettingModalProvider>
            </GestureHandlerRootView>
          </KeyboardProvider>
        </SafeAreaProvider>
      </NetworkProvider>
    </QueryClientProvider>
  );
};
