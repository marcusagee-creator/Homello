import React, { useState } from "react";
import {
  View,
  Pressable,
  TextInput,
  Alert,
  ScrollView,
} from "react-native";
import { ChevronLeft, X } from "lucide-react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import FacebookIcon from "@/assets/icons/socials/FacebookIcon";
import TikTokIcon from "@/assets/icons/socials/TikTokIcon";
import DiscordIcon from "@/assets/icons/socials/DiscordIcon";
import InstagramIcon from "@/assets/icons/socials/InstagramIcon";
import client from "@/lib/ApolloClient";
import { OnboardingMutations } from "@/lib/graphql/onboardingMutations";
import { useAuthStore } from "@/store";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";

const SOCIAL_PLATFORMS = [
  { id: "Facebook", Icon: FacebookIcon, placeholder: "facebook.com/username" },
  {
    id: "Instagram",
    Icon: InstagramIcon,
    placeholder: "instagram.com/username",
  },
  { id: "TikTok", Icon: TikTokIcon, placeholder: "tiktok.com/@username" },
  { id: "Discord", Icon: DiscordIcon, placeholder: "discord.gg/invite" },
];

const AddSocialMediaScreen: React.FC = () => {
  const { top, bottom } = useInsets();
  const { updateUser, user } = useAuthStore();

  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const existingProfile = user?.userDetails?.socialMediaProfiles?.find(
    (p) => p?.platform === selectedPlatform,
  );

  React.useEffect(() => {
    if (existingProfile) {
      setUrl(existingProfile.url || "");
    } else {
      setUrl("");
    }
  }, [selectedPlatform, existingProfile]);

  const handleBack = () => {
    router.back();
  };

  const handleSave = async () => {
    if (!selectedPlatform || !url) {
      Alert.alert("Error", "Please select a platform and enter a URL");
      return;
    }

    const trimmedUrl = url.trim();
    const finalUrl = trimmedUrl.startsWith("http")
      ? trimmedUrl
      : `https://${trimmedUrl}`;

    // Basic URL validation regex
    const urlPattern =
      /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;

    if (!urlPattern.test(finalUrl)) {
      Alert.alert("Error", "Please enter a valid URL");
      return;
    }

    setLoading(true);
    try {
      const { data } = await client.mutate<{ addSocialMediaProfile: any }>({
        mutation: OnboardingMutations.addSocialMediaProfileMutation,
        variables: {
          input: {
            platform: selectedPlatform,
            url: finalUrl,
          },
        },
      });

      if (data?.addSocialMediaProfile) {
        updateUser({
          userDetails: {
            ...(useAuthStore.getState().user?.userDetails || {}),
            ...data.addSocialMediaProfile,
          },
        });
        handleBack();
      }
    } catch (error: any) {
      console.log("Failed to add social media:", error);
      Alert.alert(
        "Error",
        error.message || "Failed to add social media profile",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    if (!selectedPlatform) return;

    Alert.alert(
      "Remove Social Media",
      `Are you sure you want to remove your ${selectedPlatform} profile?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              const { data } = await client.mutate<{
                removeSocialMediaProfile: any;
              }>({
                mutation: OnboardingMutations.removeSocialMediaProfileMutation,
                variables: { platform: selectedPlatform },
              });

              if (data?.removeSocialMediaProfile) {
                updateUser({
                  userDetails: {
                    ...(useAuthStore.getState().user?.userDetails || {}),
                    ...data.removeSocialMediaProfile,
                  },
                });
                handleBack();
              }
            } catch (error: any) {
              console.log("Failed to remove social media:", error);
              Alert.alert("Error", "Failed to remove social media profile");
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-white">
      <CustomKeyBoardView className="bg-white">
        <View className="flex-1 px-6">
          {/* Header */}
          <View className="flex-row items-center gap-4 py-4">
            <Pressable
              onPress={handleBack}
              className="h-10 w-10 items-center justify-center rounded-full bg-gray-50"
            >
              <ChevronLeft size={24} color="#111827" />
            </Pressable>
            <CustomText className="font-bold text-gray-900" size={18}>
              Social Media
            </CustomText>
          </View>

          <View className="mt-6">
            <CustomText
              className="font-bold text-black text-left mb-2"
              size="2xl"
            >
              Add Social Media
            </CustomText>
            <CustomText
              className="text-gray-600 text-left mb-8 leading-6"
              size="md"
            >
              Select a platform and enter your profile URL to connect.
            </CustomText>

            <CustomText className="text-gray-500 mb-4" size={14}>
              Select Platform
            </CustomText>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-8"
              contentContainerStyle={{ gap: 16 }}
            >
              {SOCIAL_PLATFORMS.map((platform) => {
                const isSelected = selectedPlatform === platform.id;
                return (
                  <Pressable
                    key={platform.id}
                    onPress={() => setSelectedPlatform(platform.id)}
                    className={`p-4 rounded-2xl border ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 bg-white"
                    } items-center justify-center min-w-[100px]`}
                  >
                    <platform.Icon size={32} />
                    <CustomText
                      className={`mt-2 font-medium ${
                        isSelected ? "text-primary" : "text-gray-600"
                      }`}
                      size={12}
                    >
                      {platform.id}
                    </CustomText>
                  </Pressable>
                );
              })}
            </ScrollView>

            {selectedPlatform && (
              <View className="mb-8">
                <CustomText className="text-gray-500 mb-2" size={14}>
                  Profile URL
                </CustomText>
                <TextInput
                  value={url}
                  onChangeText={setUrl}
                  placeholder={
                    SOCIAL_PLATFORMS.find((p) => p.id === selectedPlatform)
                      ?.placeholder
                  }
                  className="w-full h-14 bg-gray-50 rounded-2xl px-4 border border-gray-100 text-gray-900"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            )}

            <View className="gap-3 mt-4">
              <CustomButton
                label={
                  loading
                    ? "Saving..."
                    : existingProfile
                      ? "Update Profile"
                      : "Save Profile"
                }
                onPress={handleSave}
                disabled={loading || !selectedPlatform || !url}
                className="w-full"
              />
              {existingProfile && (
                <CustomButton
                  label="Remove Profile"
                  onPress={handleRemove}
                  disabled={loading}
                  className="w-full bg-white border border-red-500"
                  textClassName="text-red-500"
                />
              )}
            </View>
          </View>
        </View>
      </CustomKeyBoardView>
    </View>
  );
};

export default AddSocialMediaScreen;
