import { useMemo } from "react";
import { useSegments } from "expo-router";
import { useAuthStore } from "@/store/useAuthStore";
import { resolveUserRedirectPath } from "@/utils/route-guard/AuthGuard";
import { APP_DEFAULT_AUTH_PATHS, APP_GUEST_USER_PATHS } from "@/utils/config";

type Options = {
  isGuestPath?: boolean;
  isOnboardingPath?: boolean;
};

const useUserRedirectTarget = (options: Options = {}) => {
  const { isGuestPath = false, isOnboardingPath = false } = options;

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isGuest = useAuthStore((state) => state.isGuest);
  const user = useAuthStore((state) => state.user);
  const segments = useSegments();
  const fullPathName = `/${segments.join("/")}`;

  const isAuthPath = useMemo(() => {
    const cleanPathName = fullPathName.split("?")[0];
    return APP_DEFAULT_AUTH_PATHS.some((path) => {
      if (path.includes("[id]")) {
        const pathPattern = new RegExp(`^${path.replace("[id]", "([^/]+)")}$`);
        return pathPattern.test(cleanPathName);
      }
      return path === cleanPathName;
    });
  }, [fullPathName]);

  const isGuestUserAllowedPath = useMemo(() => {
    const cleanPathName = fullPathName.split("?")[0];
    return APP_GUEST_USER_PATHS.some((path) => {
      if (path.includes("[id]")) {
        const pathPattern = new RegExp(`^${path.replace("[id]", "([^/]+)")}$`);
        return pathPattern.test(cleanPathName);
      }
      return path === cleanPathName;
    });
  }, [fullPathName]);

  const target = useMemo(
    () =>
      resolveUserRedirectPath(
        user,
        isGuest,
        isGuestPath,
        isOnboardingPath,
        isGuestUserAllowedPath,
        isAuthPath,
        fullPathName,
      ),
    [user, isGuest, isGuestPath, isOnboardingPath, isGuestUserAllowedPath, isAuthPath, fullPathName],
  );

  return { isAuthenticated, isGuest, user, segments, fullPathName, target };
};

export default useUserRedirectTarget;
