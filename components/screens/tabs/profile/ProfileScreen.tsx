import React, { useEffect, useRef, useState } from "react";
import { View, ScrollView } from "react-native";
import { useLocalSearchParams } from "expo-router";
import useInsets from "@/hooks/useInsets";
import ProfileHeader from "./components/ProfileHeader";
import VerificationSection from "./components/VerificationSection";
import SocialDetailsSection from "./components/SocialDetailsSection";
import AgentInfoSection from "./components/AgentInfoSection";
import ContactDetailsSection from "./components/ContactDetailsSection";
import BioSection from "./components/BioSection";
import FavoritePlacesSection from "./components/FavoritePlacesSection";
import FurniturePreviewsSection from "./components/FurniturePreviewsSection";
import ReviewsSection from "./components/ReviewsSection";
import ListingsSection from "./components/ListingsSection";
import AccountSettingsSection from "./components/AccountSettingsSection";
import PersonalDetailsSection from "./components/PersonalDetailsSection";
import { useUser } from "@/contexts";
import { hasPermission, isProfessional } from "@/utils/permissions/auth-abac";
import { Role, VerificationStatus } from "@/lib/graphql/graphql.schema";
import GuestAuthRequired from "@/components/custom/GuestAuthRequired";

export default function ProfileScreen() {
  const { top } = useInsets();
  const { user } = useUser();
  const { scrollTo } = useLocalSearchParams<{ scrollTo?: string }>();
  const scrollRef = useRef<ScrollView>(null);
  const [topSectionHeight, setTopSectionHeight] = useState(0);
  const [reviewsHeight, setReviewsHeight] = useState(0);
  const [socialHeight, setSocialHeight] = useState(0);

  useEffect(() => {
    if (scrollTo === "lifestyle" && topSectionHeight > 0) {
      const targetY = topSectionHeight + reviewsHeight + socialHeight;
      const timer = setTimeout(() => {
        scrollRef.current?.scrollTo({ y: targetY, animated: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scrollTo, topSectionHeight, reviewsHeight, socialHeight]);

  const abacUser = user
    ? {
        id: user?.id as string,
        roles: user?.roles as Role[],
      }
    : undefined;

  const canViewPreQualification =
    user?.userDetails?.preQualificationDetails?.preQualificationStatus?.status ===
      VerificationStatus.Approved ||
    (abacUser && hasPermission(abacUser, "PreQualification", "view"));

  const canViewReviews = abacUser
    ? hasPermission(abacUser, "RatingsAndReviews", "view")
    : false;
  const canViewPersonalDetails = abacUser
    ? hasPermission(abacUser, "PersonalDetails", "view")
    : false;
  const canViewContactDetails = abacUser
    ? hasPermission(abacUser, "ContactDetails", "view")
    : false;

  return (
    <GuestAuthRequired>
      <ScrollView
        ref={scrollRef}
        className="flex-1 bg-white"
        contentContainerStyle={{ paddingBottom: 40, paddingTop: top }}
      >
        <View
          style={{
            height: 100 + top,
          }}
          className="absolute top-0 w-full bg-[#E2E5EA] opacity-50"
        />

        <View className="px-5 pt-20" onLayout={(e) => setTopSectionHeight(e.nativeEvent.layout.height)}>
          <ProfileHeader allowEdit={true} />

          <VerificationSection />
          {/* {canViewPreQualification && <PreQualificationSection />} */}
          {abacUser &&
            (isProfessional(abacUser.roles) ||
              !!user?.userDetails?.professionalDetails?.[0]) && (
            <AgentInfoSection allowEdit={true} />
          )}
          <BioSection allowEdit={true} />
          {canViewPersonalDetails && <PersonalDetailsSection />}
        </View>
        {canViewReviews && (
          <View onLayout={(e) => setReviewsHeight(e.nativeEvent.layout.height)}>
            <ReviewsSection />
          </View>
        )}

        <View className="px-5">
          <SocialDetailsSection />
          <View onLayout={(e) => setSocialHeight(e.nativeEvent.layout.y)}>
            <FavoritePlacesSection />
          </View>
          <FurniturePreviewsSection />
          <ListingsSection allowEdit={true} />
          <AccountSettingsSection />
        </View>
      </ScrollView>
    </GuestAuthRequired>
  );
}
