import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { router } from "expo-router";
import Avatar from "@/components/custom/Avatar";

export interface ChatAvatarInfo {
  url: string | null;
  name: string;
}

export interface ChatItemProps {
  id: string;
  name: string;
  message: string;
  date: string;
  avatar: string | null;
  avatars?: ChatAvatarInfo[];
  isGroup?: boolean;
  unread: number;
  participantId: string | null;
  participantName: string | null;
  propertyId?: string | null;
}

interface Props {
  item: ChatItemProps;
}

const ChatItem = ({ item }: Props) => {
  const onPress = () => {
    router.push({
      pathname: "/chat-room/[id]",
      params: {
        id: item.id,
        participantId: item.participantId,
        propertyId: item.propertyId,
      },
    });
  };
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center p-4 border-b border-black/10 bg-white active:bg-gray-50"
    >
      {item.isGroup && item.avatars && item.avatars.length > 0 ? (
        <View className="flex-row relative w-[56px] h-[56px] items-center">
          {item.avatars.slice(0, 3).map((avatarInfo, index) => (
            <View
              key={index}
              style={{
                position: "absolute",
                left: index * 10, // Offset each avatar to the right
                zIndex: index, // Ensure the rightmost avatar is on top
              }}
              className="border-2 border-white bg-white rounded-full overflow-hidden"
            >
              <Avatar
                img={avatarInfo.url ?? undefined}
                fullName={avatarInfo.name}
                showDefaultAvatar={true}
                className="rounded-full w-[36px] h-[36px]"
                innerClassName="rounded-full w-[36px] h-[36px]"
              />
            </View>
          ))}
        </View>
      ) : (
        <Avatar
          img={item.avatar ?? undefined}
          fullName={item.name}
          width={56}
          height={56}
          showDefaultAvatar={true}
          className="rounded-full"
          innerClassName="rounded-full"
        />
      )}

      <View className="flex-1 ml-4 justify-center">
        <View className="flex-row justify-between items-center mb-1">
          <CustomText
            className="text-gray-900 font-semibold line-clamp-1 w-[70%] "
            size={16}
          >
            {item.name}
          </CustomText>
          <CustomText size="xs" className="text-gray-500">
            {item.date}
          </CustomText>
        </View>
        <View className="flex-row justify-between items-center">
          <CustomText
            numberOfLines={2}
            size="sm"
            className="text-gray-600 flex-1 mr-2"
          >
            {item.message}
          </CustomText>

          {item.unread > 0 && (
            <View className="w-6 h-6 rounded-[16px] bg-primary items-center justify-center">
              <CustomText size="xs" className="text-white font-bold">
                {item.unread}
              </CustomText>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

export default ChatItem;
