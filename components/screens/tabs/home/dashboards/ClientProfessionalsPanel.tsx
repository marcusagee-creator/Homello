import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  ChevronRight,
  ClipboardCheck,
  HardHat,
  LogIn,
  Search,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import Avatar from "@/components/custom/Avatar";
import DashboardSection from "../components/DashboardSection";
import DashboardEmptyState from "../components/DashboardEmptyState";
import type { WorkedWithProfessional } from "@/hooks/useClientWorkedWith";
import type { AssignedAgentInfo } from "@/lib/services/clientAgentService";
import { Role } from "@/lib/graphql/graphql.schema";
import ClientYourAgentCard from "./ClientYourAgentCard";

type ClientProfessionalsPanelProps = {
  professionals: WorkedWithProfessional[];
  assignedAgent?: AssignedAgentInfo | null;
  isLoading: boolean;
  isGuest: boolean;
  onLogin: () => void;
};

type ProfessionalSectionConfig = {
  key: "agent" | "lender" | "inspector" | "contractor";
  title: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyMessage: string;
  findLabel: string;
  onFind: () => void;
  roleEnum: Role;
};

const SECTIONS: ProfessionalSectionConfig[] = [
  {
    key: "agent",
    title: "Agents",
    icon: Users,
    emptyTitle: "No agents yet",
    emptyMessage:
      "Agents you contact about a listing or from their profile will appear here.",
    findLabel: "Find an agent",
    onFind: () => router.navigate("/agents/select-agent"),
    roleEnum: Role.Agent,
  },
  {
    key: "lender",
    title: "Lenders",
    icon: ShieldCheck,
    emptyTitle: "No lenders yet",
    emptyMessage:
      "Lenders you connect with after pre-qualification will show up here.",
    findLabel: "Find a lender",
    onFind: () => router.push("/lenders"),
    roleEnum: Role.Lender,
  },
  {
    key: "inspector",
    title: "Inspectors",
    icon: ClipboardCheck,
    emptyTitle: "No inspectors yet",
    emptyMessage:
      "Inspectors you schedule for a property inspection will appear here.",
    findLabel: "Schedule inspection",
    onFind: () => router.push("/inspection/schedule"),
    roleEnum: Role.Inspector,
  },
  {
    key: "contractor",
    title: "Contractors",
    icon: HardHat,
    emptyTitle: "No contractors yet",
    emptyMessage:
      "Contractors you work with on repairs will show up in this list.",
    findLabel: "Find contractor",
    onFind: () => router.push("/contractors/select-contractor"),
    roleEnum: Role.Contractor,
  },
];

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
      {pro.lastMessage ? (
        <CustomText className="text-black/40 mt-1" size={12} numberOfLines={1}>
          {pro.lastMessage}
        </CustomText>
      ) : (
        <CustomText className="text-black/40 mt-1" size={12}>
          Message
        </CustomText>
      )}
    </View>
    <ChevronRight size={18} color="#B0B0B0" />
  </Pressable>
);

const ClientProfessionalsPanel = ({
  professionals,
  assignedAgent,
  isLoading,
  isGuest,
  onLogin,
}: ClientProfessionalsPanelProps) => {
  const byRole = useMemo(() => {
    const groups: Record<string, WorkedWithProfessional[]> = {
      agent: [],
      lender: [],
      inspector: [],
      contractor: [],
    };
    for (const pro of professionals) {
      if (groups[pro.role]) {
        groups[pro.role].push(pro);
      }
    }
    return groups;
  }, [professionals]);

  if (isGuest) {
    return (
      <View className="flex-1 pt-4">
        <DashboardEmptyState
          icon={LogIn}
          title="Sign in to manage pros"
          message="Find agents, lenders, and inspectors — and keep everyone you've worked with in one place."
          actionLabel="Log in"
          onActionPress={onLogin}
        />
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#000" />
      </View>
    );
  }

  const hasAny = professionals.length > 0;

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 28 }}
    >
      <ClientYourAgentCard assignedAgent={assignedAgent ?? null} isLoading={isLoading} />
      {SECTIONS.map((section) => {
        const items = byRole[section.key] ?? [];
        return (
          <DashboardSection
            key={section.key}
            title={section.title}
            icon={section.icon}
            count={items.length}
            seeAllLabel="Find"
            onSeeAll={section.onFind}
          >
            {items.length === 0 ? (
              <DashboardEmptyState
                icon={section.icon}
                title={section.emptyTitle}
                message={section.emptyMessage}
                actionLabel={section.findLabel}
                onActionPress={section.onFind}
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
    </ScrollView>
  );
};

export default ClientProfessionalsPanel;
