import React, { useState } from "react";
import { View, ScrollView, Pressable, ActivityIndicator } from "react-native";
import useInsets from "@/hooks/useInsets";
import { ChevronLeft } from "lucide-react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import ProfileHeader from "./components/ProfileHeader";
import BioSection from "./components/BioSection";
import ContactDetailsSection from "./components/ContactDetailsSection";
import ReviewsSection from "./components/ReviewsSection";
import ListingsSection from "./components/ListingsSection";
import ProfessionalTrustSection from "./components/ProfessionalTrustSection";
import { Role, User } from "@/lib/graphql/graphql.schema";
import PerformanceStatsSection from "./components/PerformanceStatsSection";
import ContactAgentModal from "./components/ContactAgentModal";
import { useQuery } from "@tanstack/react-query";
import { publicUserQuery } from "@/lib/graphql/professionalQueries";
import { userPropertiesQuery } from "@/lib/graphql/propertyQueries";
import client from "@/lib/ApolloClient";
import { clientAgentService } from "@/lib/services/clientAgentService";
import Toast from "react-native-toast-message";

const PROVIDER_ROLES = new Set([
  Role.Inspector,
  Role.Contractor,
  Role.Lender,
  "Inspector",
  "Contractor",
  "Lender",
  "Title",
]);

const PublicProfileScreen = () => {
  const { top, bottom } = useInsets();
  const router = useRouter();
  const { id, role = Role.Agent, dealId } = useLocalSearchParams<{
    id?: string;
    role?: string;
    dealId?: string;
  }>();
  const [isContactModalVisible, setIsContactModalVisible] = useState(false);
  const [adding, setAdding] = useState(false);

  const {
    data: profileUser,
    isLoading: isProfileLoading,
    error: profileError,
  } = useQuery({
    queryKey: ["public-profile", id],
    queryFn: async () => {
      if (!id) return null;
      const result = await client.query<{ user: User }>({
        query: publicUserQuery,
        variables: { id },
        fetchPolicy: "network-only",
      });
      return result.data?.user;
    },
    enabled: !!id,
  });

  const { data: properties } = useQuery({
    queryKey: ["user-properties", id],
    queryFn: async () => {
      if (!id) return [];
      const result = await client.query<{ userProperties: any[] }>({
        query: userPropertiesQuery,
        variables: { userId: id },
        fetchPolicy: "network-only",
      });
      return result.data?.userProperties ?? [];
    },
    enabled: !!id && role === Role.Agent,
  });

  const isAgent = role === Role.Agent;
  const canAddToDeal =
    !!dealId && !!profileUser?.id && PROVIDER_ROLES.has(role as any);
  const isLoading = isProfileLoading;

  const handleAddToDeal = async () => {
    if (!dealId || !profileUser?.id) return;
    try {
      setAdding(true);
      await clientAgentService.addProviderToDeal({
        dealId: String(dealId),
        providerUserId: profileUser.id,
        role: String(role),
      });
      Toast.show({
        type: "success",
        text1: "Added to deal",
        text2: "This provider is now on the deal People tab.",
      });
      router.push({
        pathname: "/deals/[dealId]",
        params: { dealId: String(dealId) },
      });
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Could not add to deal",
        text2: err?.message || "Try again",
      });
    } finally {
      setAdding(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#0039FF" />
      </View>
    );
  }

  if (profileError || !profileUser) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-5">
        <CustomText className="text-center text-gray-500 mb-4">
          {profileError
            ? "Failed to load profile. Please try again later."
            : "Profile not found."}
        </CustomText>
        <Pressable
          onPress={() => router.back()}
          className="bg-primary px-6 py-3 rounded-full"
        >
          <CustomText className="text-white font-bold">Go Back</CustomText>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <View
        style={{ height: 150 + top }}
        className="absolute top-0 w-full bg-[#E2E5EA] opacity-50"
      />

      <View
        style={{ paddingTop: top + 10 }}
        className="px-5 flex-row items-center gap-4 z-10"
      >
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full items-center justify-center border border-black/10 bg-white"
        >
          <ChevronLeft size={24} color="#000" />
        </Pressable>
        <CustomText className="font-bold text-black" size={18}>
          View Profile
        </CustomText>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: bottom + 40, paddingTop: 10 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-10">
          <ProfileHeader
            user={profileUser}
            allowEdit={false}
            onSendMessage={() => setIsContactModalVisible(true)}
          />
        </View>

        {canAddToDeal ? (
          <View className="px-5 mt-4">
            <CustomButton
              label={adding ? "Adding..." : "Add to Deal"}
              onPress={handleAddToDeal}
              loading={adding}
              disabled={adding}
            />
          </View>
        ) : null}

        <View className="px-5">
          <ProfessionalTrustSection user={profileUser} role={role} />
        </View>

        <View className="px-5">
          <PerformanceStatsSection properties={properties} />
        </View>

        <View className="px-5">
          <BioSection user={profileUser} allowEdit={false} />
        </View>

        <View className="px-5">
          <ContactDetailsSection user={profileUser} allowEdit={false} />
        </View>

        {isAgent && (
          <View className="px-5">
            <ListingsSection
              allowEdit={false}
              user={profileUser}
              properties={properties}
            />
          </View>
        )}

        {isAgent && <ReviewsSection />}
      </ScrollView>

      <ContactAgentModal
        isVisible={isContactModalVisible}
        onClose={() => setIsContactModalVisible(false)}
        agentName={`${profileUser.firstName} ${profileUser.lastName}`}
        agentId={profileUser.id}
      />
    </View>
  );
};

export default PublicProfileScreen;
