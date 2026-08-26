import React from "react";
import { Image, Pressable, View } from "react-native";
import { router } from "expo-router";
import { AlertTriangle, ChevronRight, FileStack } from "lucide-react-native";
import moment from "moment";
import CustomText from "@/components/text/CustomText";
import DashboardSection from "../components/DashboardSection";
import DashboardEmptyState from "../components/DashboardEmptyState";
import DashboardListRow from "../components/DashboardListRow";
import type { DealRecord } from "@/lib/services/clientAgentService";

const STATUS_LABELS: Record<string, string> = {
  searching: "Searching",
  showing: "Showing",
  under_contract: "Under contract",
  cancelled: "Cancelled",
  closed: "Closed",
};

export const openDeal = (deal: DealRecord) => {
  router.push({
    pathname: "/deals/[dealId]",
    params: { dealId: deal.id },
  });
};

export const DealCard = ({ deal }: { deal: DealRecord }) => {
  const address = [
    deal.property?.streetAddress,
    deal.property?.city,
    deal.property?.state,
  ]
    .filter(Boolean)
    .join(", ");
  const title =
    deal.property?.title || address || `Property ${deal.propertyId.slice(-6)}`;

  return (
    <Pressable
      onPress={() => openDeal(deal)}
      className="mx-5 mb-2.5 flex-row items-center border border-[#00000012] rounded-[14px] overflow-hidden bg-white"
    >
      <View className="w-[72px] h-[72px] bg-gray-100">
        {deal.property?.photo ? (
          <Image
            source={{ uri: deal.property.photo }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : null}
      </View>
      <View className="flex-1 px-3 py-2.5">
        <CustomText className="font-semibold text-black" size={14} numberOfLines={1}>
          {title}
        </CustomText>
        <CustomText className="text-black/45 mt-0.5" size={12} numberOfLines={1}>
          {STATUS_LABELS[deal.dealStatus] ?? deal.dealStatus}
          {deal.inquiryType ? ` · ${deal.inquiryType.replace("_", " ")}` : ""}
        </CustomText>
        {deal.nextDeadline ? (
          <CustomText className="text-black/40 mt-1" size={11}>
            Next: {moment(deal.nextDeadline).format("MMM D")}
          </CustomText>
        ) : null}
      </View>
      <View className="pr-3">
        <ChevronRight size={18} color="#B0B0B0" />
      </View>
    </Pressable>
  );
};

type AgentDealsSectionsProps = {
  deals: DealRecord[];
  isLoading: boolean;
};

export const AgentNeedsAttentionSection = ({
  deals,
  isLoading,
}: AgentDealsSectionsProps) => {
  const items = deals.flatMap((deal) =>
    (deal.attentionItems ?? []).map((item) => ({ deal, item })),
  );

  return (
    <DashboardSection
      title="Needs Attention"
      icon={AlertTriangle}
      count={items.length}
    >
      {isLoading ? null : items.length === 0 ? (
        <DashboardEmptyState
          icon={AlertTriangle}
          title="Nothing urgent"
          message="Overdue and due-soon milestones on your deals will show up here."
          compact
        />
      ) : (
        items.slice(0, 6).map(({ deal, item }, index) => (
          <DashboardListRow
            key={`${deal.id}-${item.milestoneKey || index}`}
            title={item.label}
            subtitle={
              deal.property?.title ||
              deal.property?.streetAddress ||
              `Deal ${deal.id.slice(-6)}`
            }
            meta={item.severity.replace("_", " ")}
            onPress={() => openDeal(deal)}
          />
        ))
      )}
    </DashboardSection>
  );
};

export const AgentMyDealsSection = ({
  deals,
  isLoading,
}: AgentDealsSectionsProps) => (
  <DashboardSection title="My Deals" icon={FileStack} count={deals.length}>
    {isLoading ? null : deals.length === 0 ? (
      <DashboardEmptyState
        icon={FileStack}
        title="No active deals"
        message="Client inquiries and tours routed to you will appear here as deals."
        compact
      />
    ) : (
      deals.slice(0, 8).map((deal) => <DealCard key={deal.id} deal={deal} />)
    )}
  </DashboardSection>
);

type ClientMyDealsPanelProps = {
  deals: DealRecord[];
  isLoading: boolean;
};

const ClientMyDealsPanel = ({ deals, isLoading }: ClientMyDealsPanelProps) => {
  if (isLoading) return null;

  return (
    <DashboardSection title="My Deals" icon={FileStack} count={deals.length}>
      {deals.length === 0 ? (
        <DashboardEmptyState
          icon={FileStack}
          title="No deals yet"
          message="Property inquiries and tours will appear here as you explore homes."
          compact
        />
      ) : (
        deals.map((deal) => <DealCard key={deal.id} deal={deal} />)
      )}
    </DashboardSection>
  );
};

export default ClientMyDealsPanel;
