import React from "react";
import { View, Pressable, Alert } from "react-native";
import * as WebBrowser from 'expo-web-browser';
import { ChevronRight } from "lucide-react-native";
import NotificationIcon from "@/assets/icons/profile/NotificationIcon";
// import PaymentIcon from "@/assets/icons/profile/PaymentIcon";
import PrivacyIcon from "@/assets/icons/profile/PrivacyIcon";
import PrivacyPolicyIcon from "@/assets/icons/profile/PrivacyPolicyIcon";
import TermsIcon from "@/assets/icons/profile/TermsIcon";
import CautionIcon from "@/assets/icons/profile/CautionIcon";
import LogoutIcon from "@/assets/icons/profile/LogoutIcon";
import CustomText from "@/components/text/CustomText";
import { useAuthStore } from "@/store/useAuthStore";
import { router } from "expo-router";
import client from "@/lib/ApolloClient";
import { removeUserMutation } from "@/lib/graphql/onboardingMutations";
import { Users } from "lucide-react-native";

interface SettingItemProps {
  icon: React.ReactNode;
  label: string;
  onPress?: () => void;
  showChevron?: boolean;
  isDestructive?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  label,
  onPress,
  showChevron = true,
  isDestructive = false,
}) => {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center justify-between active:opacity-70"
    >
      <View className="flex-row items-center">
        <View
          className={`w-10 h-10 rounded-full ${isDestructive ? "bg-red-50" : "bg-[#E5EEFF]"} items-center justify-center`}
        >
          {icon}
        </View>
        <CustomText className="ml-3 text-gray-800 font-medium">
          {label}
        </CustomText>
      </View>
      {showChevron && <ChevronRight size={20} color="#8E9BAE" />}
    </Pressable>
  );
};

const AccountSettingsSection = () => {
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to permanently delete your account? This action is irreversible and all your data will be permanently removed.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const { data } = await client.mutate({
                mutation: removeUserMutation,
                variables: { id: user?.id },
              });
              if (data) {
                logout({ redirect: true });
              }
            } catch (error: any) {
              console.log("Delete account error:", error);
              Alert.alert(
                "Deletion Blocked",
                error.message || "Failed to delete account. Please try again."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)]  border border-black/15">
      <CustomText size="lg" className="text-gray-900 mb-5 font-bold">
        Account Settings
      </CustomText>

      <View className="gap-6">
        <SettingItem
          icon={<Users size={20} color="#0039FF" />}
          label="Find Pros"
          onPress={() => router.push("/find-pros")}
        />
        <SettingItem
          icon={<NotificationIcon size={20} color="#0039FF" />}
          label="Notification Preferences"
          onPress={() => router.push("/notification-preferences")}
        />
        {/* <SettingItem
          icon={<PaymentIcon size={20} color="#0039FF" />}
          label="Payment Methods"
          onPress={() => router.push("/payment-method")}
        /> */}
        <SettingItem
          icon={<PrivacyIcon size={20} color="#0039FF" />}
          label="Security & Password"
          onPress={() => router.push("/security")}
        />
        <SettingItem
          icon={<PrivacyPolicyIcon size={20} color="#0039FF" />}
          label="Privacy Policy"
          onPress={() => WebBrowser.openBrowserAsync('https://homello.org/privacy-policy').catch(err => console.log("Couldn't load page", err))}
        />
        <SettingItem
          icon={<TermsIcon size={20} color="#0039FF" />}
          label="Terms and Conditions"
          onPress={() => WebBrowser.openBrowserAsync('https://homello.org/terms-of-service').catch(err => console.log("Couldn't load page", err))}
        />

        <View className="h-[1px] bg-border my-1" />

        <SettingItem
          icon={<CautionIcon size={20} color="#FF3B30" />}
          label="Delete Account"
          onPress={handleDeleteAccount}
          isDestructive
          showChevron={false}
        />
        <SettingItem
          icon={<LogoutIcon size={20} color="#0039FF" />}
          label="Log Out"
          onPress={() => logout({ redirect: true })}
          showChevron={false}
        />
      </View>
    </View>
  );
};

export default AccountSettingsSection;
