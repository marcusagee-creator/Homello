import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  HardHat,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";

type Category = {
  key: string;
  label: string;
  description: string;
  icon: LucideIcon;
  onPress: (dealId?: string) => void;
};

const CATEGORIES: Category[] = [
  {
    key: "Agent",
    label: "Agents",
    description: "Local listing and buyer experts",
    icon: Users,
    onPress: (dealId) =>
      router.push({
        pathname: "/agents/select-agent",
        params: dealId ? { dealId } : undefined,
      }),
  },
  {
    key: "Lender",
    label: "Lenders",
    description: "Financing partners for your buyers",
    icon: ShieldCheck,
    onPress: (dealId) =>
      router.push({
        pathname: "/lenders",
        params: dealId ? { dealId } : undefined,
      }),
  },
  {
    key: "Inspector",
    label: "Inspectors",
    description: "Schedule home inspections",
    icon: ClipboardCheck,
    onPress: (dealId) =>
      router.push({
        pathname: "/inspection/schedule",
        params: dealId ? { dealId } : undefined,
      }),
  },
  {
    key: "Contractor",
    label: "Contractors",
    description: "Repair and remodel trades",
    icon: HardHat,
    onPress: (dealId) =>
      router.push({
        pathname: "/contractors/select-contractor",
        params: dealId ? { dealId } : undefined,
      }),
  },
];

export default function FindProsScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{ category?: string; dealId?: string }>();
  const dealId = params.dealId as string | undefined;
  const autoNavigated = React.useRef(false);

  React.useEffect(() => {
    if (!params.category || autoNavigated.current) return;
    const match = CATEGORIES.find(
      (c) => c.key.toLowerCase() === String(params.category).toLowerCase(),
    );
    if (match) {
      autoNavigated.current = true;
      match.onPress(dealId);
    }
  }, [params.category, dealId]);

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
        <CustomText className="ml-4 font-bold" size={20}>
          Find Pros
        </CustomText>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: bottom + 40 }}
      >
        <CustomText className="text-black/50 mb-4" size={14}>
          Browse Homello providers by category. From a deal, you can add them to
          the People tab after opening their profile.
        </CustomText>

        {CATEGORIES.map((category) => {
          const Icon = category.icon;
          return (
            <Pressable
              key={category.key}
              onPress={() => category.onPress(dealId)}
              className="flex-row items-center gap-3 border border-[#00000012] rounded-[14px] px-3.5 py-3.5 bg-white mb-2.5"
            >
              <View className="w-10 h-10 rounded-[12px] bg-black/[0.04] items-center justify-center">
                <Icon size={18} color="#1A1A1A" strokeWidth={1.85} />
              </View>
              <View className="flex-1">
                <CustomText className="font-semibold text-black" size={14}>
                  {category.label}
                </CustomText>
                <CustomText className="text-black/45 mt-0.5" size={12}>
                  {category.description}
                </CustomText>
              </View>
              <ChevronRight size={18} color="#B0B0B0" />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
