import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  FileText,
  Users,
} from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import { clientAgentService } from "@/lib/services/clientAgentService";
import DashboardSection from "@/components/screens/tabs/home/components/DashboardSection";
import DashboardEmptyState from "@/components/screens/tabs/home/components/DashboardEmptyState";
import DashboardListRow from "@/components/screens/tabs/home/components/DashboardListRow";
import Avatar from "@/components/custom/Avatar";
import Toast from "react-native-toast-message";
import HomeTabButton from "@/components/screens/tabs/home/components/HomeTabButton";

const STATUS_LABELS: Record<string, string> = {
  searching: "Searching",
  showing: "Showing",
  under_contract: "Under contract",
  cancelled: "Cancelled",
  closed: "Closed",
};

type Tab = "overview" | "people";

export default function DealDetailScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{ dealId?: string }>();
  const dealId = params.dealId as string;
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [removingId, setRemovingId] = useState<string | null>(null);

  const { data: deal, isLoading, refetch } = useQuery({
    queryKey: ["deal", dealId],
    queryFn: () => clientAgentService.getDeal(dealId),
    enabled: !!dealId,
  });

  const removeProvider = async (providerUserId: string) => {
    try {
      setRemovingId(providerUserId);
      await clientAgentService.removeProviderFromDeal({
        dealId,
        providerUserId,
      });
      await refetch();
      queryClient.invalidateQueries({ queryKey: ["agentDeals"] });
      Toast.show({ type: "success", text1: "Provider removed" });
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Could not remove provider",
        text2: err?.message || "Try again",
      });
    } finally {
      setRemovingId(null);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator color="#000" />
      </View>
    );
  }

  if (!deal) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-5">
        <CustomText className="text-black/50 mb-4">Deal not found.</CustomText>
        <Pressable onPress={() => router.back()}>
          <CustomText className="font-semibold">Go back</CustomText>
        </Pressable>
      </View>
    );
  }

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
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <View
        style={{ paddingTop: top + 10 }}
        className="px-5 pb-4 flex-row items-center border-b border-gray-100"
      >
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full border border-gray-200"
        >
          <ChevronLeft size={24} color="#000" />
        </Pressable>
        <CustomText className="ml-4 font-bold flex-1" size={18} numberOfLines={1}>
          {title}
        </CustomText>
      </View>

      <View className="mx-5 mt-3 mb-2 flex-row border-b border-black/10">
        <HomeTabButton
          label="Overview"
          isActive={tab === "overview"}
          onPress={() => setTab("overview")}
        />
        <HomeTabButton
          label="People"
          isActive={tab === "people"}
          onPress={() => setTab("people")}
        />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom + 40, paddingTop: 8 }}
      >
        {tab === "overview" ? (
          <>
            <View className="mx-5 mb-4 border border-[#00000012] rounded-[14px] overflow-hidden bg-white">
              {deal.property?.photo ? (
                <Image
                  source={{ uri: deal.property.photo }}
                  className="w-full h-40"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-full h-28 bg-gray-100" />
              )}
              <View className="p-4">
                <CustomText className="font-bold text-black" size={16}>
                  {title}
                </CustomText>
                <CustomText className="text-black/50 mt-1" size={13}>
                  {STATUS_LABELS[deal.dealStatus] ?? deal.dealStatus}
                  {deal.inquiryType
                    ? ` · ${deal.inquiryType.replace("_", " ")}`
                    : ""}
                </CustomText>
                {deal.property?.price != null ? (
                  <CustomText className="font-semibold text-black mt-2" size={15}>
                    ${Number(deal.property.price).toLocaleString()}
                  </CustomText>
                ) : null}
              </View>
            </View>

            <View className="px-5 mb-4 flex-row gap-2">
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/listing/[id]",
                    params: {
                      id: deal.propertyId,
                      isMls: deal.property?.isMls ? "true" : "false",
                    },
                  })
                }
                className="flex-1 border border-[#00000012] rounded-[12px] py-3 items-center"
              >
                <CustomText className="font-semibold" size={13}>
                  View listing
                </CustomText>
              </Pressable>
              {deal.contractId ? (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "/contracts/[contractId]",
                      params: { contractId: deal.contractId! },
                    })
                  }
                  className="flex-1 bg-black rounded-[12px] py-3 items-center"
                >
                  <CustomText className="font-semibold text-white" size={13}>
                    Open contract
                  </CustomText>
                </Pressable>
              ) : null}
            </View>

            <DashboardSection
              title="Needs attention"
              icon={AlertTriangle}
              count={deal.attentionItems?.length ?? 0}
            >
              {(deal.attentionItems?.length ?? 0) === 0 ? (
                <DashboardEmptyState
                  icon={AlertTriangle}
                  title="No open issues"
                  message="Milestones look healthy for this deal."
                  compact
                />
              ) : (
                (deal.attentionItems ?? []).map((item, idx) => (
                  <DashboardListRow
                    key={`${item.milestoneKey}-${idx}`}
                    title={item.label}
                    meta={item.severity.replace("_", " ")}
                    showChevron={false}
                  />
                ))
              )}
            </DashboardSection>

            {deal.nextDeadline ? (
              <DashboardSection title="Next deadline" icon={FileText}>
                <View className="mx-5 border border-[#00000012] rounded-[14px] px-4 py-3.5 bg-white">
                  <CustomText className="font-semibold" size={14}>
                    {moment(deal.nextDeadline).format("ddd, MMM D YYYY")}
                  </CustomText>
                </View>
              </DashboardSection>
            ) : null}
          </>
        ) : (
          <>
            <DashboardSection
              title="Connected providers"
              icon={Users}
              count={deal.providers?.length ?? 0}
              seeAllLabel="Find"
              onSeeAll={() =>
                router.push({
                  pathname: "/find-pros",
                  params: { dealId: deal.id },
                })
              }
            >
              {(deal.providers?.length ?? 0) === 0 ? (
                <DashboardEmptyState
                  icon={Users}
                  title="No providers on this deal"
                  message="Find an inspector, contractor, or lender and add them from their profile."
                  actionLabel="Find pros"
                  onActionPress={() =>
                    router.push({
                      pathname: "/find-pros",
                      params: { dealId: deal.id },
                    })
                  }
                  compact
                />
              ) : (
                (deal.providers ?? []).map((p) => {
                  const name =
                    `${p.provider?.firstName || ""} ${p.provider?.lastName || ""}`.trim() ||
                    "Provider";
                  return (
                    <View
                      key={p.id}
                      className="mx-5 mb-2.5 border border-[#00000012] rounded-[14px] px-3.5 py-3 bg-white"
                    >
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: "/profile/[id]",
                            params: {
                              id: p.providerUserId,
                              role: p.role,
                              dealId: deal.id,
                            },
                          })
                        }
                        className="flex-row items-center"
                      >
                        <Avatar
                          img={p.provider?.profileImage?.url}
                          fullName={name}
                          width={44}
                          height={44}
                          showDefaultAvatar
                          className="rounded-full"
                          innerClassName="rounded-full"
                        />
                        <View className="flex-1 ml-3">
                          <CustomText className="font-semibold" size={14}>
                            {name}
                          </CustomText>
                          <CustomText className="text-black/45 mt-0.5" size={12}>
                            {p.role}
                          </CustomText>
                        </View>
                        <ChevronRight size={18} color="#B0B0B0" />
                      </Pressable>
                      <Pressable
                        onPress={() => removeProvider(p.providerUserId)}
                        disabled={removingId === p.providerUserId}
                        className="mt-3 py-2.5 rounded-[10px] border border-[#00000012] items-center"
                      >
                        <CustomText className="font-semibold text-black/70" size={13}>
                          {removingId === p.providerUserId
                            ? "Removing..."
                            : "Remove"}
                        </CustomText>
                      </Pressable>
                    </View>
                  );
                })
              )}
            </DashboardSection>

            <View className="px-5 gap-2">
              {(
                [
                  ["Inspector", "Find inspector"],
                  ["Contractor", "Find contractor"],
                  ["Lender", "Find lender"],
                ] as const
              ).map(([role, label]) => (
                <Pressable
                  key={role}
                  onPress={() =>
                    router.push({
                      pathname: "/find-pros",
                      params: { category: role, dealId: deal.id },
                    })
                  }
                  className="border border-[#00000012] rounded-[12px] py-3.5 items-center bg-white"
                >
                  <CustomText className="font-semibold" size={14}>
                    {label}
                  </CustomText>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
