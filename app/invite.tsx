import { Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  claimDeferredInvite,
  storeInviteFromDeepLink,
} from "@/lib/services/inviteDeferredService";

/** Opens create-account signup with the referring agent from universal/app links. */
export default function InviteRedirect() {
  const params = useLocalSearchParams<{ ref?: string; tk?: string }>();
  const ref = typeof params.ref === "string" ? params.ref : undefined;
  const tk = typeof params.tk === "string" ? params.tk : undefined;
  const [resolvedRef, setResolvedRef] = useState<string | undefined>(ref);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      await storeInviteFromDeepLink({ ref, tk });
      const claimed = await claimDeferredInvite(tk).catch(() => null);
      if (cancelled) return;

      const agentId = ref?.trim() || claimed || undefined;
      setResolvedRef(agentId);
      setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [ref, tk]);

  if (!ready) return null;

  return (
    <Redirect
      href={
        resolvedRef
          ? { pathname: "/(auth)/create-account", params: { ref: resolvedRef } }
          : "/(auth)/create-account"
      }
    />
  );
}
