import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { claimDeferredInvite } from "@/lib/services/inviteDeferredService";

/** Claims a deferred invite on first app launch after install (IP or token match). */
export default function PendingInviteBootstrap() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) return;
    claimDeferredInvite().catch(() => undefined);
  }, [isAuthenticated]);

  return null;
}
