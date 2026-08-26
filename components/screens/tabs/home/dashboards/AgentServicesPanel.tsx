import React, { useMemo } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { router } from "expo-router";
import {
  ChevronRight,
  ClipboardCheck,
  HardHat,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import Avatar from "@/components/custom/Avatar";
import DashboardSection from "../components/DashboardSection";
import DashboardEmptyState from "../components/DashboardEmptyState";
import type { WorkedWithProfessional } from "@/hooks/useClientWorkedWith";
import type { DealRecord } from "@/lib/services/clientAgentService";
import { Role } from "@/lib/graphql/graphql.schema";

type AgentServicesPanelProps = {
  professionals: WorkedWithProfessional[];
  deals: DealRecord[];
  isLoading: boolean;
};

type ProviderSectionConfig = {
  key: "lender" | "inspector" | "contractor";
  title: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyMessage: string;
  findLabel: string;
  roleEnum: Role;
  findCategory: string;
};

const SECTIONS: ProviderSectionConfig[] = [
  {
    key: "inspector",
    title: "Inspectors",
    icon: ClipboardCheck,
    emptyTitle: "No inspectors yet",
    emptyMessage:
      "Inspectors you schedule or add to a deal will appear here.",
    findLabel: "Find inspector",
    roleEnum: Role.Inspector,
    findCategory: "Inspector",
  },
  {
    key: "contractor",
    title: "Contractors",
    icon: HardHat,
    emptyTitle: "No contractors yet",
    emptyMessage:
      "Contractors you connect with on repairs will show up here.",
    findLabel: "Find contractor",
    roleEnum: Role.Contractor,
    findCategory: "Contractor",
  },
  {
    key: "lender",
    title: "Lenders",
    icon: ShieldCheck,
    emptyTitle: "No lenders yet",
    emptyMessage:
      "Lenders you work with on buyer financing will appear here.",
    findLabel: "Find lender",
    roleEnum: Role.Lender,
    findCategory: "Lender",
  },
];

const PROVIDER_ROLES = new Set(["lender", "inspector", "contractor"]);

const openFindPros = (category?: string) => {
  if (category === "Contractor") {
    router.push("/contractors/select-contractor");
    return;
  }
  router.push({
    pathname: "/find-pros",
    ...(category ? { params: { category } } : {}),
  });
};

const openProfessional = (pro: WorkedWithProfessional, roleEnum: Role) => {
  if (pro.conversationId) {
    router.push({
      pathname: "/chat-room/[id]",
      params: {
        id: pro.conversationId,
        participantId: pro.userId,
        propertyId: pro.propertyId || undefined,
      },
    });
    return;
  }
  router.push({
    pathname: "/profile/[id]",
    params: {
      id: pro.userId,
      role: roleEnum,
    },
  });
};

const ProfessionalRow = ({
  pro,
  roleEnum,
}: {
  pro: WorkedWithProfessional;
  roleEnum: Role;
}) => (
  <Pressable
    onPress={() => openProfessional(pro, roleEnum)}
    className="mx-5 mb-2.5 flex-row items-center border border-[#00000012] rounded-[14px] px-3.5 py-3 bg-white"
  >
    <Avatar
      img={pro.avatar ?? undefined}
      fullName={pro.name}
      width={48}
      height={48}
      showDefaultAvatar
      className="rounded-full"
      innerClassName="rounded-full"
    />
    <View className="flex-1 ml-3 mr-2">
      <CustomText className="font-semibold text-black" size={14} numberOfLines={1}>
        {pro.name}
      </CustomText>
      <CustomText className="text-black/40 mt-1" size={12} numberOfLines={1}>
        {pro.lastMessage || pro.roleLabel}
      </CustomText>
    </View>
    <ChevronRight size={18} color="#B0B0B0" />
  </Pressable>
);

function mergeDealProviders(
  professionals: WorkedWithProfessional[],
  deals: DealRecord[],
): WorkedWithProfessional[] {
  const byUser = new Map(professionals.map((p) => [p.userId, p]));

  for (const deal of deals) {
    for (const provider of deal.providers ?? []) {
      if (byUser.has(provider.providerUserId)) continue;

      const role = (provider.role || "").toLowerCase();
      if (!PROVIDER_ROLES.has(role)) continue;

      const name =
        `${provider.provider?.firstName || ""} ${provider.provider?.lastName || ""}`.trim() ||
        "Provider";

      byUser.set(provider.providerUserId, {
        userId: provider.providerUserId,
        name,
        role,
        roleLabel: provider.role,
        avatar: provider.provider?.profileImage?.url || null,
        conversationId: deal.conversationId ?? null,
        propertyId: deal.propertyId,
        lastMessage:
          deal.property?.title || deal.property?.streetAddress || "On deal",
      });
    }
  }

  return Array.from(byUser.values());
}

const AgentServicesPanel = ({
  professionals,
  deals,
  isLoading,
}: AgentServicesPanelProps) => {
  const providerPros = useMemo(() => {
    const fromInbox = professionals.filter((p) => PROVIDER_ROLES.has(p.role));
    return mergeDealProviders(fromInbox, deals);
  }, [professionals, deals]);

  const byRole = useMemo(() => {
    const groups: Record<string, WorkedWithProfessional[]> = {
      lender: [],
      inspector: [],
      contractor: [],
    };
    for (const pro of providerPros) {
      const role = pro.role.toLowerCase();
      if (groups[role]) {
        groups[role].push(pro);
      }
    }
    return groups;
  }, [providerPros]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center py-10">
        <ActivityIndicator color="#000" />
      </View>
    );
  }

  return (
    <>
      {SECTIONS.map((section) => {
        const items = byRole[section.key] ?? [];
        return (
          <DashboardSection
            key={section.key}
            title={section.title}
            icon={section.icon}
            count={items.length}
            seeAllLabel="Find"
            onSeeAll={() => openFindPros(section.findCategory)}
          >
            {items.length === 0 ? (
              <DashboardEmptyState
                icon={section.icon}
                title={section.emptyTitle}
                message={section.emptyMessage}
                actionLabel={section.findLabel}
                onActionPress={() => openFindPros(section.findCategory)}
                compact
              />
            ) : (
              items.map((pro) => (
                <ProfessionalRow
                  key={pro.userId}
                  pro={pro}
                  roleEnum={section.roleEnum}
                />
              ))
            )}
          </DashboardSection>
        );
      })}

      <View className="px-5 pb-2">
        <Pressable
          onPress={() => openFindPros()}
          className="flex-row items-center gap-3 border border-[#00000012] rounded-[14px] px-3.5 py-3.5 bg-white"
        >
          <View className="w-10 h-10 rounded-[12px] bg-black/[0.04] items-center justify-center">
            <Users size={18} color="#1A1A1A" strokeWidth={1.85} />
          </View>
          <View className="flex-1">
            <CustomText className="font-semibold text-black" size={14}>
              View all pros
            </CustomText>
            <CustomText className="text-black/45 mt-0.5" size={12}>
              Browse the Homello provider directory
            </CustomText>
          </View>
          <ChevronRight size={18} color="#B0B0B0" />
        </Pressable>
      </View>
    </>
  );
};

export default AgentServicesPanel;
