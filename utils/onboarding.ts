import { Role } from "@/lib/graphql/graphql.schema";

type OnboardingStep = {
  screen: string;
  prev: OnboardingStep | null;
  next: OnboardingStep | null;
};

type OnboardingFlow = {
  current: OnboardingStep;
};

const createOnboardingFlow = (screens: string[]): OnboardingFlow => {
  const nodes: OnboardingStep[] = screens.map((s) => ({
    screen: s,
    prev: null,
    next: null,
  }));
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].prev = i > 0 ? nodes[i - 1] : null;
    nodes[i].next = i < nodes.length - 1 ? nodes[i + 1] : null;
  }
  return { current: nodes[0] };
};

const CLIENT_ONBOARDING = createOnboardingFlow([
  "/(onboarding)",
  "/(onboarding)/update-profile",
  "/(onboarding)/verify-phone",
  "/(onboarding)/phone-verified",
  "/(onboarding)/preferences",
  "/(onboarding)/location",
]);

const PROFESSIONAL_ONBOARDING = createOnboardingFlow([
  "/(onboarding)",
  "/(onboarding)/professional-role",
  "/(onboarding)/update-profile",
  "/(onboarding)/verify-phone",
  "/(onboarding)/phone-verified",
  "/(onboarding)/professional-details",
  "/(onboarding)/professional-verification",
  "/(onboarding)/profile-pending",
]);

export const APP_DEFAULT_ONBOARDING: Record<string, OnboardingFlow> = {
  [Role.Client]: CLIENT_ONBOARDING,
  Buyer: CLIENT_ONBOARDING,
  Seller: CLIENT_ONBOARDING,
  Renter: CLIENT_ONBOARDING,
  Landlord: CLIENT_ONBOARDING,
  [Role.Agent]: PROFESSIONAL_ONBOARDING,
  [Role.Lender]: PROFESSIONAL_ONBOARDING,
  [Role.Contractor]: PROFESSIONAL_ONBOARDING,
  [Role.Inspector]: PROFESSIONAL_ONBOARDING,
  [Role.Admin]: createOnboardingFlow(["/(onboarding)"]),
};

export const getOnboardingStep = (
  role: Role | string,
  path: string,
): OnboardingStep | null => {
  const flow = APP_DEFAULT_ONBOARDING[role];
  if (!flow) return null;
  let node: OnboardingStep | null = flow.current;
  while (node) {
    if (node.screen === path) return node;
    node = node.next;
  }
  return null;
};

export const getOnboardingNext = (
  role: Role | string,
  path: string,
): string | null => {
  const node = getOnboardingStep(role, path);
  return node?.next?.screen ?? null;
};

export const getOnboardingPrev = (
  role: Role | string,
  path: string,
): string | null => {
  const node = getOnboardingStep(role, path);
  return node?.prev?.screen ?? null;
};

export const getOnboardingNav = (
  role: Role | string,
  path: string,
): { prev: string | null; next: string | null } => {
  const node = getOnboardingStep(role, path);
  return {
    prev: node?.prev?.screen ?? null,
    next: node?.next?.screen ?? null,
  };
};
