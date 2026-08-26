import React, { useState } from "react";
import { View, Pressable, Alert, ActivityIndicator, Linking } from "react-native";
import { SquarePen } from "lucide-react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import FacebookIcon from "@/assets/icons/socials/FacebookIcon";
import TikTokIcon from "@/assets/icons/socials/TikTokIcon";
import DiscordIcon from "@/assets/icons/socials/DiscordIcon";
import InstagramIcon from "@/assets/icons/socials/InstagramIcon";
import { useUser } from "@/contexts";
import client from "@/lib/ApolloClient";
import { OnboardingMutations } from "@/lib/graphql/onboardingMutations";
import { useAuthStore } from "@/store";

const SOCIAL_ICON_MAP: { [key: string]: any } = {
  Discord: DiscordIcon,
  TikTok: TikTokIcon,
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
};

const SocialDetailsSection = () => {
  const { user } = useUser();
  const { updateUser } = useAuthStore();
  const [removingPlatform, setRemovingPlatform] = useState<string | null>(null);

  const socialProfiles = user?.userDetails?.socialMediaProfiles || [];

  const handleRemoveSocial = (platform: string) => {
    Alert.alert(
      "Remove Social Media",
      `Are you sure you want to remove your ${platform} profile?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            setRemovingPlatform(platform);
            try {
              const { data } = await client.mutate<{ removeSocialMediaProfile: any }>({
                mutation: OnboardingMutations.removeSocialMediaProfileMutation,
                variables: { platform },
              });

              if (data?.removeSocialMediaProfile) {
                updateUser({
                  userDetails: {
                    ...(useAuthStore.getState().user?.userDetails || {}),
                    ...data.removeSocialMediaProfile,
                  },
                });
              }
            } catch (error: any) {
              console.log("Failed to remove social media:", error);
              Alert.alert("Error", "Failed to remove social media profile");
            } finally {
              setRemovingPlatform(null);
            }
          },
        },
      ],
    );
  };

  const handleOpenSocial = (url: string) => {
    if (url) {
      Linking.openURL(url).catch((err) =>
        console.log("Couldn't load page", err),
      );
    }
  };

  return (
    <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)]  border border-black/15 relative">
      <View className="flex-row items-center justify-between mb-6">
        <CustomText className="text-gray-900 font-bold" size={16}>
          Social Media & Links
        </CustomText>
        <Pressable
          onPress={() => router.push("/add-social-media")}
          className="active:opacity-70"
        >
          <SquarePen size={20} color="#111827" />
        </Pressable>
      </View>

      <View className="flex-row items-center gap-3">
        {socialProfiles.map((profile, index) => {
          if (!profile) return null;
          const Icon = SOCIAL_ICON_MAP[profile.platform || ""];
          if (!Icon) return null;

          return (
            <Pressable
              key={index}
              onPress={() => handleOpenSocial(profile.url || "")}
              onLongPress={() => handleRemoveSocial(profile.platform || "")}
              className="active:opacity-70"
              disabled={removingPlatform === profile.platform}
            >
              {removingPlatform === profile.platform ? (
                <ActivityIndicator size="small" color="#111827" />
              ) : (
                <Icon size={24} />
              )}
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => router.push("/add-social-media")}
          className="w-8 h-8 rounded-full items-center justify-center active:opacity-70"
        >
          <CustomText size={24} className="text-black -mt-1">
            +
          </CustomText>
        </Pressable>
      </View>
    </View>
  );
};

export default SocialDetailsSection;

