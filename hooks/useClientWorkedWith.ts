import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tourService } from "@/lib/services/tourService";
import { chatService } from "@/lib/services/chatService";
import { propertyService } from "@/lib/services/propertyService";
import { useBookmarks } from "@/hooks/useBookmarks";
import type { Property } from "@/types/property";
import type { InboxEntry } from "@/lib/graphql/graphql.schema";

export type WorkedWithProfessional = {
  userId: string;
  name: string;
  role: string;
  roleLabel: string;
  avatar: string | null;
  conversationId: string | null;
  propertyId: string | null;
  lastMessage: string | null;
};

const ROLE_LABELS: Record<string, string> = {
  agent: "Agent",
  lender: "Lender",
  contractor: "Contractor",
  inspector: "Inspector",
};

const PROFESSIONAL_ROLES = new Set([
  "agent",
  "lender",
  "contractor",
  "inspector",
]);

function normalizeRole(role?: string | null, roles?: (string | null)[] | null) {
  const fromRoles = (roles || [])
    .map((r) => (r || "").toLowerCase())
    .find((r) => PROFESSIONAL_ROLES.has(r));
  if (fromRoles) return fromRoles;
  const fromParticipant = (role || "").toLowerCase();
  if (PROFESSIONAL_ROLES.has(fromParticipant)) return fromParticipant;
  return fromParticipant || "other";
}

export function mapInboxProfessionals(
  inbox: InboxEntry[],
  currentUserId: string | null,
): WorkedWithProfessional[] {
  const byUser = new Map<string, WorkedWithProfessional>();

  for (const entry of inbox) {
    const others = entry.conversation.participants.filter(
      (p) => p.userId && p.userId !== currentUserId,
    );

    for (const other of others) {
      const role = normalizeRole(entry.participantRole, other.roles);
      if (!PROFESSIONAL_ROLES.has(role)) continue;
      if (!other.userId || byUser.has(other.userId)) continue;

      const name =
        `${other.firstName || ""} ${other.lastName || ""}`.trim() ||
        "Professional";

      byUser.set(other.userId, {
        userId: other.userId,
        name,
        role,
        roleLabel: ROLE_LABELS[role] || "Professional",
        avatar: (other.profileImage as any)?.url || null,
        conversationId: entry.conversation.id,
        propertyId: (entry.conversation as any).property || null,
        lastMessage: entry.conversation.lastMessage?.text || null,
      });
    }
  }

  return Array.from(byUser.values());
}

function contactedPropertyIds(
  inbox: InboxEntry[],
  currentUserId: string | null,
): string[] {
  const ids = new Set<string>();
  for (const entry of inbox) {
    const propertyId = (entry.conversation as any).property as
      | string
      | null
      | undefined;
    if (!propertyId) continue;

    const hasPro = entry.conversation.participants.some((p) => {
      if (!p.userId || p.userId === currentUserId) return false;
      const role = normalizeRole(entry.participantRole, p.roles);
      return PROFESSIONAL_ROLES.has(role);
    });
    if (hasPro) ids.add(propertyId);
  }
  return Array.from(ids);
}

async function hydrateProperties(ids: string[]): Promise<Property[]> {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  const results = await Promise.all(
    unique.map(async (id) => {
      try {
        const { item } = await propertyService.getById(id);
        return item;
      } catch {
        return null;
      }
    }),
  );
  return results.filter((p): p is Property => Boolean(p));
}

export function useClientWorkedWith(options: {
  userId: string | null | undefined;
  enabled: boolean;
}) {
  const { userId, enabled } = options;
  const { bookmarkedProperties, isLoading: bookmarksLoading } = useBookmarks();

  const { data: tours = [], isLoading: toursLoading } = useQuery({
    queryKey: ["myScheduledTours", "client-worked-with"],
    queryFn: () => tourService.getMyScheduledTours(),
    enabled,
  });

  const { data: inbox = [], isLoading: inboxLoading } = useQuery({
    queryKey: ["inbox", "client-worked-with", userId],
    queryFn: () => chatService.getInbox(50),
    enabled: enabled && !!userId,
  });

  const tourPropertyIds = useMemo(
    () =>
      tours
        .map((t) => t.propertyId)
        .filter((id): id is string => Boolean(id)),
    [tours],
  );

  const contactPropertyIds = useMemo(
    () => contactedPropertyIds(inbox, userId ?? null),
    [inbox, userId],
  );

  const { data: tourProperties = [], isLoading: tourPropsLoading } = useQuery({
    queryKey: ["client-tour-properties", tourPropertyIds],
    queryFn: () => hydrateProperties(tourPropertyIds),
    enabled: enabled && tourPropertyIds.length > 0,
  });

  const { data: contactedProperties = [], isLoading: contactPropsLoading } =
    useQuery({
      queryKey: ["client-contacted-properties", contactPropertyIds],
      queryFn: () => hydrateProperties(contactPropertyIds),
      enabled: enabled && contactPropertyIds.length > 0,
    });

  const professionals = useMemo(
    () => mapInboxProfessionals(inbox, userId ?? null),
    [inbox, userId],
  );

  return {
    savedProperties: bookmarkedProperties as Property[],
    tourProperties,
    contactedProperties,
    tours,
    professionals,
    isLoading:
      (enabled &&
        (bookmarksLoading ||
          toursLoading ||
          inboxLoading ||
          tourPropsLoading ||
          contactPropsLoading)) ||
      false,
  };
}
