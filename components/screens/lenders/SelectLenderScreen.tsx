import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, type Href, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import BackIcon from "@/assets/icons/BackIcon";
import { cn } from "@/utils/cn";
import Toast from "react-native-toast-message";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import LenderCard, {
  type LenderCardData,
} from "@/components/screens/lenders/components/LenderCard";
import LenderCardSkeleton from "@/components/screens/lenders/components/LenderCardSkeleton";
import { professionalService } from "@/lib/services/professionalService";

type LenderCategory = "recommended" | "other";


const SelectLenderScreen = () => {
  const { top, bottom } = useInsets();
  const { propertyId, dealId } = useLocalSearchParams<{
    propertyId?: string;
    dealId?: string;
  }>();
  const [tab, setTab] = useState<LenderCategory>("recommended");

  const selectedLenderId = usePreQualificationStore((s) => s.selectedLenderId);
  const setSelectedLenderId = usePreQualificationStore(
    (s) => s.setSelectedLenderId,
  );

  const { data: lenders = [], isLoading, error } = useQuery({
    queryKey: ["lenders", tab],
    queryFn: async () => {
      const response = await professionalService.getProfessionals({
        type: "Lender",
        page: 1,
        limit: 20,
        professionalFilter: {},
      });
      console.log(response);
      if (response.success && response.data) {
        return response.data.data.map((user: any) => {
          const address = user.userDetails?.address;
          const profDetails = user.userDetails?.professionalDetails?.[0];
          const serviceArea = profDetails?.serviceAreaLocation?.[0]?.address;

          let region = "Serving United States";
          if (address?.city && address?.state) {
            region = `Serving ${address.city}, ${address.state}`;
          } else if (serviceArea) {
            region = `Serving ${serviceArea}`;
          }

          return {
            id: user.id,
            name: `${user.firstName} ${user.lastName || ""}`.trim() || "Lender",
            region,
            approvalLabel: "Fast Approval",
            closingRateLabel: "95% Closing Rate",
            rating: 4.5,
            reviewsCount: 20,
            avgProcessingDays: 3,
            badge: undefined,
            category: tab,
          };
        });
      }
      return [];
    },
  });

  const handleContinue = () => {
    if (!selectedLenderId) {
      Toast.show({
        type: "error",
        text1: "Select a lender",
        text2: "Please choose a lender to continue.",
      });
      return;
    }

    // router.push("/pre-qualification" as unknown as Href);

 
    router.navigate({
      pathname: "/chat-room/[id]",
      params: { id: "new", participantId: selectedLenderId ,propertyId: propertyId as string},
    });
  };
  

  

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View style={{ paddingTop: top + 10 }} className="px-5">
        <View className="flex-row items-center mb-6 gap-4">
          <Pressable
            onPress={() => router.back()}
            className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
          >
            <BackIcon />
          </Pressable>

          <CustomText size={14} className="flex-1 text-start">
            Select Lender
          </CustomText>
        </View>

        <CustomText
          size={32}
          className="text-black font-bold text-start tracking-tighter"
        >
          Select a Lender
        </CustomText>

        <CustomText
          className="text-black/60 text-start mt-3 leading-tight tracking-tighter max-w-[95%]"
          size={14}
        >
          Choose a lender to continue your pre-qualification request. We
          recommend lenders based on your location and Activity history
        </CustomText>

        <View className="flex-row items-end mt-6">
          <Pressable
            onPress={() => {
              setTab("recommended");
              setSelectedLenderId(null);
            }}
            className="mr-10 pb-2"
          >
            <CustomText
              size={16}
              className={cn(
                "font-semibold tracking-tighter",
                tab === "recommended" ? "text-primary" : "text-black/50",
              )}
            >
              Recommended
            </CustomText>
            <View
              className={cn(
                "h-[2px] rounded-full mt-2 tracking-tighter",
                tab === "recommended" ? "bg-primary" : "bg-transparent",
              )}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              setTab("other");
              setSelectedLenderId(null);
            }}
            className="pb-2"
          >
            <CustomText
              size={16}
              className={cn(
                "font-semibold",
                tab === "other" ? "text-primary" : "text-black/50",
              )}
            >
              Other Lenders
            </CustomText>
            <View
              className={cn(
                "h-[2px] rounded-full mt-2",
                tab === "other" ? "bg-primary" : "bg-transparent",
              )}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 18,
          paddingBottom: bottom + 140,
        }}
      >
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <LenderCardSkeleton key={`lender-skeleton-${i}`} />
          ))
        ) : lenders.length > 0 ? (
          lenders.map((lender: LenderCardData) => {
            const selected = lender.id === selectedLenderId;

            return (
              <LenderCard
                key={lender.id}
                lender={lender}
                selected={selected}
                onSelect={(id) => setSelectedLenderId(id)}
                onViewProfile={(lenderId) => {
                  router.push({
                    pathname: "/profile/[id]",
                    params: {
                      id: lenderId,
                      role: "Lender",
                      ...(dealId ? { dealId } : {}),
                    },
                  });
                }}
              />
            );
          })
        ) : (
          <View className="flex-1 items-center justify-center mt-10">
            <CustomText className="text-black/50 text-center">
              No lenders found in this category.
            </CustomText>
          </View>
        )}
      </ScrollView>

      <View
        style={{ paddingBottom: Math.max(16, bottom + 16) }}
        className="px-5 pt-4 border-t border-border bg-white"
      >
        <CustomButton
          label="Continue"
          onPress={handleContinue}
          disabled={!selectedLenderId}
          className="mb-0"
        />
      </View>
    </View>
  );
};

export default SelectLenderScreen;
