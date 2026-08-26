import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import CustomText from "@/components/text/CustomText";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import CustomButton from "@/components/button/CustomButton";
import AgentCard, { Agent } from "./components/AgentCard";
import AgentCardSkeleton from "./components/AgentCardSkeleton";
import AgentFilters from "./components/AgentFilters";
import BackIcon from "@/assets/icons/BackIcon";
import { useAuthStore } from "@/store/useAuthStore";
import { professionalsQuery } from "@/lib/graphql/professionalMutations";
import {
  ProfessionalsFilterInput,
  PaginatedProfessionals,
} from "@/lib/graphql/graphql.schema";
import { clientAgentService } from "@/lib/services/clientAgentService";
import Toast from "react-native-toast-message";

const SelectAgentScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { dealId } = useLocalSearchParams<{ dealId?: string }>();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"location" | "name">("location");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const user = useAuthStore((s) => s.user);
  const location =
    user?.userDetails?.address?.city ||
    user?.userDetails?.address?.state ||
    "Youngstown";

  const filter: ProfessionalsFilterInput = {
    type: "Agent",
    search: searchQuery || undefined,
    professionalFilter:
      activeTab === "location" && location
        ? { serviceAreaMatch: location, needsVerifiedLicenseOnly: true }
        : { needsVerifiedLicenseOnly: true },
    page: 1,
    limit: 20,
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["professionals", filter],
    queryFn: async () => {
      const client = (await import("@/lib/ApolloClient")).default;
      const result = await client.query({
        query: professionalsQuery,
        variables: { filter },
        fetchPolicy: "network-only",
      });
      return result.data as { professionals: PaginatedProfessionals };
    },
  });

  const assignMutation = useMutation({
    mutationFn: (agentId: string) => clientAgentService.assignAgent(agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myAssignedAgent"] });
      Toast.show({
        type: "success",
        text1: "Agent selected",
        text2: "This agent is now your assigned Homello agent.",
      });
      router.back();
    },
    onError: (err: Error) => {
      Toast.show({
        type: "error",
        text1: "Could not assign agent",
        text2: err.message,
      });
    },
  });

  const agents: Agent[] = (data?.professionals?.data ?? []).map(
    (user: any) => ({
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      agency:
        user.userDetails?.professionalDetails?.brokerageName ||
        "Independent Agent",
      rating: 0,
      reviewsCount: 0,
      priceRange: { min: "$0", max: "$0" },
      teamSalesLast3Months: 0,
      teamSalesInLocation: 0,
      avatar: user.profileImage?.url,
    }),
  );

  const totalAgents = data?.professionals?.total ?? 0;

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View style={{ paddingTop: insets.top + 10 }} className="px-5 bg-white">
        <View className="flex-row items-center mb-6 gap-4">
          <Pressable
            onPress={() => router.back()}
            className="w-[48px] h-[48px] border border-black/10 rounded-full items-center justify-center active:opacity-70"
          >
            <BackIcon />
          </Pressable>
          <CustomText size={14} className="flex-1 text-start">
            Select Agent
          </CustomText>
        </View>
      </View>

      <CustomKeyBoardView
        className="flex-1"
        contentPaddingBottom={insets.bottom + (selectedAgentId ? 160 : 100)}
        stickyHeaderIndices={[1]}
      >
        <View className="px-5">
          <CustomText
            size={32}
            className="text-black font-bold text-start tracking-tighter"
          >
            Real Estate Agent in {location}
          </CustomText>

          <CustomText
            className="text-black/60 text-start mt-3 leading-tight tracking-tighter max-w-[95%]"
            size={14}
          >
            Choose a verified Homello partner agent to guide your home search.
          </CustomText>
        </View>

        <View className="px-5 pt-8 bg-white">
          <CustomText className="font-bold text-black mb-4" size={18}>
            Find a Real Estate Agent
          </CustomText>

          <AgentFilters
            activeTab={activeTab}
            onTabChange={setActiveTab}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </View>

        <View className="px-5">
          {isLoading ? (
            <View>
              {Array.from({ length: 5 }).map((_, i) => (
                <AgentCardSkeleton key={`agent-skeleton-${i}`} />
              ))}
            </View>
          ) : error ? (
            <View className="items-center py-8">
              <CustomText className="text-red-500 text-center" size={14}>
                Failed to load agents. Please try again.
              </CustomText>
            </View>
          ) : (
            <>
              <CustomText className="text-primary font-bold mb-6" size={16}>
                {totalAgents.toLocaleString()} Agents found
              </CustomText>

              {agents.map((item) => (
                <AgentCard
                  key={item.id}
                  agent={item}
                  dealId={dealId}
                  isSelected={selectedAgentId === item.id}
                  onPress={() => setSelectedAgentId(item.id)}
                  onMorePress={() => {}}
                />
              ))}

              {totalAgents > agents.length && (
                <Pressable className="items-center py-4 active:opacity-70">
                  <CustomText className="text-primary font-bold" size={16}>
                    See more
                  </CustomText>
                </Pressable>
              )}
            </>
          )}
        </View>
      </CustomKeyBoardView>

      {selectedAgentId ? (
        <View
          style={{ paddingBottom: insets.bottom + 12 }}
          className="absolute bottom-0 left-0 right-0 px-5 pt-4 bg-white border-t border-black/10"
        >
          <CustomButton
            label={assignMutation.isPending ? "Assigning..." : "Choose this agent"}
            disabled={assignMutation.isPending}
            onPress={() => assignMutation.mutate(selectedAgentId)}
            className="mb-0"
          />
        </View>
      ) : null}
    </View>
  );
};

export default SelectAgentScreen;
