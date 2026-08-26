import React, { useEffect, useState } from "react";
import { View, ScrollView, Pressable, Switch, Platform } from "react-native";
import { router } from "expo-router";
import {
  ChevronLeft,
  Bell,
  Home,
  TrendingDown,
  MessageSquare,
} from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import { useAuthStore } from "@/store/useAuthStore";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { updateNotificationPreferencesMutation } from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import SavedSearchCard from "./components/SavedSearchCard";

interface PreferenceItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  isEnabled: boolean;
  onToggle: (value: boolean) => void;
}

const PreferenceItem: React.FC<PreferenceItemProps> = ({
  icon,
  title,
  description,
  isEnabled,
  onToggle,
}) => (
  <View className="flex-row items-center justify-between py-4">
    <View className="flex-row flex-1 items-start">
      <View className="w-10 h-10 rounded-full bg-[#E7F2FF] items-center justify-center mt-1">
        {icon}
      </View>
      <View className="ml-4 flex-1 pr-4">
        <CustomText className="text-gray-900 font-semibold text-[16px]">
          {title}
        </CustomText>
        <CustomText size="sm" className="text-gray-500 mt-1">
          {description}
        </CustomText>
      </View>
    </View>
    <Switch
      value={isEnabled}
      onValueChange={onToggle}
      trackColor={{ false: "#E5E7EB", true: "#0039FF" }}
      thumbColor={Platform.OS === "ios" ? undefined : "#FFFFFF"}
      ios_backgroundColor="#E5E7EB"
    />
  </View>
);

export default function NotificationPreferencesScreen() {
  const { top, bottom } = useInsets();
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);

  const [preferences, setPreferences] = useState({
    messages: false,
    propertyAlerts: false,
    priceDrop: false,
  });

  useEffect(() => {
    if (user?.userDetails?.notificationPreferences) {
      const prefs = user.userDetails.notificationPreferences;
      setPreferences({
        messages: prefs.includes("MESSAGES"),
        propertyAlerts: prefs.includes("PROPERTY_ALERTS"),
        priceDrop: prefs.includes("PRICE_DROP"),
      });
    }
  }, [user?.userDetails?.notificationPreferences]);

  const { mutate } = useMutation({
    mutationFn: async (newPrefs: string[]) => {
      const result: any = await client.mutate({
        mutation: updateNotificationPreferencesMutation,
        variables: {
          preferences: newPrefs,
        },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data.updateNotificationPreferences;
    },
    onSuccess: (data) => {
      updateUserStore({
        userDetails: {
          ...user?.userDetails,
          notificationPreferences: data.notificationPreferences,
        },
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Failed to update preferences",
      });
    },
  });

  const togglePreference = (key: keyof typeof preferences) => {
    const updatedPrefs = { ...preferences, [key]: !preferences[key] };
    setPreferences(updatedPrefs);

    const prefsArray: string[] = [];
    if (updatedPrefs.messages) prefsArray.push("MESSAGES");
    if (updatedPrefs.propertyAlerts) prefsArray.push("PROPERTY_ALERTS");
    if (updatedPrefs.priceDrop) prefsArray.push("PRICE_DROP");

    mutate(prefsArray);
  };

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-gray-100 bg-white">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full border border-gray-200 active:bg-gray-50"
        >
          <ChevronLeft size={20} color="#111827" />
        </Pressable>
        <CustomText size="xl" className="text-gray-900 font-bold ml-4">
          Notification Preferences
        </CustomText>
      </View>

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Preferences Section */}
        <View className="bg-white rounded-[28px] p-6 mt-5  border border-black/15">
          <CustomText size="lg" className="text-gray-900 font-bold mb-2">
            Preferences
          </CustomText>

          <PreferenceItem
            icon={<MessageSquare size={20} color="#0039FF" />}
            title="Message Notifications"
            description="New messages and chat updates"
            isEnabled={preferences.messages}
            onToggle={() => togglePreference("messages")}
          />
          <View className="h-[1px] bg-gray-100" />
          <PreferenceItem
            icon={<Bell size={20} color="#0039FF" />}
            title="Property Alerts"
            description="New listings matching your searches"
            isEnabled={preferences.propertyAlerts}
            onToggle={() => togglePreference("propertyAlerts")}
          />
          <View className="h-[1px] bg-gray-100" />
          <PreferenceItem
            icon={<TrendingDown size={20} color="#0039FF" />}
            title="Price Drop Alerts"
            description="Price changes on saved properties"
            isEnabled={preferences.priceDrop}
            onToggle={() => togglePreference("priceDrop")}
          />
        </View>

        {/* Saved Searches Section */}
        <View className="bg-white rounded-[28px] p-6 mt-5  border border-black/15">
          <CustomText size="lg" className="text-gray-900 font-bold mb-4">
            Saved Searches
          </CustomText>

          <SavedSearchCard
            title="3BR Apartments in Manhattan"
            details="3 beds • 4K • Manhattan"
            onEdit={() => console.log("Edit 3BR")}
            onAlerts={() => console.log("Alerts 3BR")}
          />

          <SavedSearchCard
            title="Luxury Condos Downtown"
            details="2+ beds • $1M+ • Downtown"
            onEdit={() => console.log("Edit Luxury")}
            onAlerts={() => console.log("Alerts Luxury")}
          />
        </View>
      </ScrollView>
    </View>
  );
}
