import {
  getPendingInviteToken,
  setPendingReferringAgentId,
  setPendingInviteToken,
} from "@/lib/invite/pendingReferrer";

function getInviteApiBaseUrl(): string {
  const graphqlUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!graphqlUrl) return "";
  return graphqlUrl.replace(/\/graphql\/?$/, "");
}

export async function claimDeferredInvite(
  inviteToken?: string,
): Promise<string | null> {
  const baseUrl = getInviteApiBaseUrl();
  if (!baseUrl) return null;

  const token = inviteToken || (await getPendingInviteToken());
  const response = await fetch(`${baseUrl}/invite/claim`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(token ? { inviteToken: token } : {}),
  });

  if (!response.ok) return null;

  const data = (await response.json()) as { referringAgentId?: string | null };
  const referringAgentId = data.referringAgentId?.trim();
  if (!referringAgentId) return null;

  await setPendingReferringAgentId(referringAgentId);
  if (token) {
    await setPendingInviteToken(token);
  }

  return referringAgentId;
}

export async function storeInviteFromDeepLink(input: {
  ref?: string;
  tk?: string;
}): Promise<void> {
  if (input.tk?.trim()) {
    await setPendingInviteToken(input.tk.trim());
  }
  if (input.ref?.trim()) {
    await setPendingReferringAgentId(input.ref.trim());
  }
}
