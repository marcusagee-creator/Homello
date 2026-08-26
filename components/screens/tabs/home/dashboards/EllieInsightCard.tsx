import React, { useMemo } from "react";
import { Image, Pressable, View } from "react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import { ELLIE_AVATAR_URL } from "@/constants/aiPersona";
import type { DealRecord } from "@/lib/services/clientAgentService";

type EllieInsight = {
  id: string;
  message: string;
  actionLabel: string;
  onPress: () => void;
};

type EllieInsightCardProps = {
  deals: DealRecord[];
};

const EllieInsightCard = ({ deals }: EllieInsightCardProps) => {
  const insight = useMemo<EllieInsight | null>(() => {
    const overdue = deals.find((d) => (d.overdueCount ?? 0) > 0);
    if (overdue) {
      return {
        id: `overdue-${overdue.id}`,
        message: `A contract milestone is overdue on ${
          overdue.property?.title ||
          overdue.property?.streetAddress ||
          "one of your deals"
        }. Review dates to keep the transaction on track.`,
        actionLabel: "Review deal",
        onPress: () =>
          router.push({
            pathname: "/deals/[dealId]",
            params: { dealId: overdue.id },
          }),
      };
    }

    const dueSoon = deals.find((d) =>
      (d.attentionItems ?? []).some((i) => i.severity === "due_soon"),
    );
    if (dueSoon) {
      const item = (dueSoon.attentionItems ?? []).find(
        (i) => i.severity === "due_soon",
      );
      const isInspection = (item?.milestoneKey || "")
        .toLowerCase()
        .includes("inspect");
      return {
        id: `duesoon-${dueSoon.id}`,
        message: isInspection
          ? "An inspection deadline is approaching. Connect an inspector if you haven’t already."
          : `${item?.label || "A deadline"} is coming up. Ellie can help you keep the deal moving.`,
        actionLabel: isInspection ? "Find inspector" : "Open deal",
        onPress: () => {
          if (isInspection) {
            router.push({
              pathname: "/find-pros",
              params: { category: "Inspector", dealId: dueSoon.id },
            });
            return;
          }
          router.push({
            pathname: "/deals/[dealId]",
            params: { dealId: dueSoon.id },
          });
        },
      };
    }

    const underContract = deals.find(
      (d) => d.dealStatus === "under_contract" && !d.contractId,
    );
    if (underContract) {
      return {
        id: `contract-${underContract.id}`,
        message:
          "A deal is marked under contract without a linked contract document. Upload or open the contract to unlock milestones.",
        actionLabel: "Open deal",
        onPress: () =>
          router.push({
            pathname: "/deals/[dealId]",
            params: { dealId: underContract.id },
          }),
      };
    }

    if (deals.length > 0) {
      return {
        id: "healthy",
        message:
          "Your deals look on track. Use Services for Your Deals when a transaction needs an inspector, contractor, or lender.",
        actionLabel: "Find pros",
        onPress: () => router.push("/find-pros"),
      };
    }

    return {
      id: "empty",
      message:
        "When deals start flowing, Ellie will surface deadlines, risks, and the next best provider to add.",
      actionLabel: "Browse listings",
      onPress: () => router.navigate("/(tabs)/search"),
    };
  }, [deals]);

  if (!insight) return null;

  return (
    <View className="mx-5 mb-5 border border-amber-200 bg-amber-50 rounded-[16px] px-4 py-4">
      <View className="flex-row items-center mb-2">
        <Image
          source={{ uri: ELLIE_AVATAR_URL }}
          style={{ width: 32, height: 32, borderRadius: 16, marginRight: 10 }}
          resizeMode="cover"
        />
        <CustomText className="font-bold text-amber-900" size={14}>
          Ellie
        </CustomText>
        <CustomText className="text-amber-700/70 ml-2" size={12}>
          Daily summary
        </CustomText>
      </View>
      <CustomText className="text-amber-950/80 leading-5" size={13}>
        {insight.message}
      </CustomText>
      <Pressable
        onPress={insight.onPress}
        className="mt-3 self-start px-3.5 py-2 rounded-[10px] bg-amber-900"
      >
        <CustomText className="text-white font-semibold" size={13}>
          {insight.actionLabel}
        </CustomText>
      </Pressable>
    </View>
  );
};

export default EllieInsightCard;
