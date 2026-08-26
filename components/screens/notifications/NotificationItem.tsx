import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

interface NotificationItemProps {
  title: React.ReactNode;
  meta?: React.ReactNode;
  message?: string;
  time: string;
  unread?: boolean;
  Icon: React.ReactNode;
  onPress?: () => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  title,
  meta,
  message,
  time,
  unread,
  Icon,
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-start py-4 px-5 active:bg-gray-50 bg-white border-b border-gray-100"
    >
      {/* Icon Container */}
      <View
        className={cn(
          "w-12 h-12 rounded-full items-center justify-center border border-black/10 mt-1",
        )}
      >
        {Icon}
      </View>

      {/* Content Section */}
      <View className="flex-1 ml-4 justify-center">
        {typeof title === "string" ? (
          <CustomText
            size={16}
            className="text-black font-semibold"
            numberOfLines={2}
          >
            {title}
          </CustomText>
        ) : (
          title
        )}
        {meta ? <View className="mt-2">{meta}</View> : null}
        {message && (
          <CustomText
            size={14}
            className="text-black/80 mt-1"
            numberOfLines={3}
          >
            {message}
          </CustomText>
        )}
        <CustomText
          size={12}
          className="text-black/50 mt-2 tracking-tight"
        >
          {time}
        </CustomText>
      </View>

      {/* Unread Indicator */}
      <View className="ml-2 pt-2">
        {unread && (
          <View className="w-2 h-2 rounded-full bg-primary" />
        )}
      </View>
    </Pressable>
  );
};

export default NotificationItem;
