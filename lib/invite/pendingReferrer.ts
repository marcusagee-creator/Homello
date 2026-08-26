import AsyncStorage from "@react-native-async-storage/async-storage";

const PENDING_REFERRER_KEY = "homello_pending_referring_agent_id";
const PENDING_INVITE_TOKEN_KEY = "homello_pending_invite_token";

export async function getPendingReferringAgentId(): Promise<string | undefined> {
  const value = await AsyncStorage.getItem(PENDING_REFERRER_KEY);
  return value?.trim() || undefined;
}

export async function setPendingReferringAgentId(agentId: string): Promise<void> {
  await AsyncStorage.setItem(PENDING_REFERRER_KEY, agentId.trim());
}

export async function clearPendingReferringAgentId(): Promise<void> {
  await AsyncStorage.multiRemove([
    PENDING_REFERRER_KEY,
    PENDING_INVITE_TOKEN_KEY,
  ]);
}

export async function getPendingInviteToken(): Promise<string | undefined> {
  const value = await AsyncStorage.getItem(PENDING_INVITE_TOKEN_KEY);
  return value?.trim() || undefined;
}

export async function setPendingInviteToken(token: string): Promise<void> {
  await AsyncStorage.setItem(PENDING_INVITE_TOKEN_KEY, token.trim());
}

export async function resolveReferringAgentId(
  fromParams?: string,
): Promise<string | undefined> {
  if (fromParams?.trim()) {
    await setPendingReferringAgentId(fromParams.trim());
    return fromParams.trim();
  }
  return getPendingReferringAgentId();
}
