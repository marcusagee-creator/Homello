import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import BackIcon from "@/assets/icons/BackIcon";
import ChatHeaderSkeleton from "./ChatHeaderSkeleton";

interface ChatHeaderProps {
  title?: string;
  onBackPress?: () => void;
  isLoading?: boolean;
}

const ChatHeader = ({ title, onBackPress, isLoading }: ChatHeaderProps) => {
  if (isLoading) {
    return <ChatHeaderSkeleton />;
  }

  return (
    <View className="flex-row items-center px-5 pt-4 pb-4 bg-white">
      <Pressable
        onPress={onBackPress}
        className="w-10 h-10 rounded-full border border-gray-200 items-center justify-center active:bg-gray-50 mr-4"
      >
        <BackIcon size={20} color="#111827" />
      </Pressable>
      <CustomText size="xl" className="text-gray-900 font-bold">
        {title}
      </CustomText>
    </View>
  );
};

export default ChatHeader;
