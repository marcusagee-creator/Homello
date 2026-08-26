import React from "react";
import { View, Pressable } from "react-native";
import { router } from "expo-router";
import NotificationIcon from "@/assets/icons/home/NotificationIcon";
import CustomText from "@/components/text/CustomText";

interface NotificationButtonProps {
  unreadCount: number;
  className?: string;
}

const NotificationButton: React.FC<NotificationButtonProps> = ({
  unreadCount,
  className = "",
}) => {
  return (
    <Pressable
      onPress={() => router.navigate("/(tabs)/notifications")}
      className={`p-3 rounded-full border border-black/10 relative ${className}`}
    >
      <NotificationIcon size={24} color="#000000" />
      {unreadCount > 0 && (
        <View className="absolute top-[6px] right-[6px] min-w-[18px] h-[18px] rounded-[9px] bg-[#0039FF] items-center justify-center px-1">
          <CustomText size={10} className="text-white font-bold">
            {unreadCount > 99 ? "99+" : String(unreadCount)}
          </CustomText>
        </View>
      )}
    </Pressable>
  );
};

export default NotificationButton;
