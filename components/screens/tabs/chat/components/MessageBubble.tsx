import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import ReplyIcon from "@/assets/icons/chat/ReplyIcon";
import EmojiIcon from "@/assets/icons/chat/EmojiIcon";
import SeenIcon from "@/assets/icons/chat/SeenIcon";
import SentIcon from "@/assets/icons/chat/SentIcon";
import Avatar from "@/components/custom/Avatar";
import AudioPlayer from "./AudioPlayer";
import ImageGrid from "./ImageGrid";

export interface Message {
  id: string;
  text?: string;
  time: string;
  sender: "me" | "other";
  status?: "sent" | "delivered" | "read";
  avatar?: string;
  isOnline?: boolean;
  images?: string[];
  type?: "text" | "image" | "audio" | "file";
  mediaUrl?: string;
  duration?: number;
  showAvatar?: boolean;
  readerAvatar?: string;
  role?: string;
  isGroup?: boolean;
}

interface MessageBubbleProps {
  item: Message;
  currentAvatar?: string;
  onReply?: () => void;
  onEmoji?: () => void;
}

const MessageBubble = ({
  item,
  currentAvatar,
  onReply,
  onEmoji,
}: MessageBubbleProps) => {
  const isMe = item.sender === "me";

  const getRoleLabel = (role?: string) => {
    if (!role) return "";
    const lowerRole = role.toLowerCase();
    if (lowerRole.includes("client")) return "Client";
    if (lowerRole.includes("contractor")) return "Contractor";
    if (lowerRole.includes("inspector")) return "Inspector";
    if (lowerRole.includes("agent")) return "Agent";
    if (lowerRole.includes("lender")) return "Lender";
    if (lowerRole.includes("seller")) return "Seller";
    return role;
  };

  const roleLabel = getRoleLabel(item.role);

  return (
    <View
      className={`flex-row px-4 ${isMe ? "justify-end" : "justify-start"} ${item.showAvatar ? "mb-6" : "mb-1"}`}
    >
      {!isMe && (
        <View className="relative mr-2 mt-auto w-8">
          {item.showAvatar && (
            <>
              <Avatar
                img={item.avatar}
                width={32}
                height={32}
                className="rounded-full"
                innerClassName="rounded-full"
              />
              {item.isOnline && (
                <View className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white" />
              )}
            </>
          )}
        </View>
      )}

      {isMe && (
        <View className="flex-row items-center mr-2">
          <Pressable onPress={onReply} className="mr-3 opacity-60">
            <ReplyIcon size={16} color="#6B7280" />
          </Pressable>
          <Pressable onPress={onEmoji} className="opacity-60">
            <EmojiIcon size={16} color="#6B7280" />
          </Pressable>
        </View>
      )}

      <View className={`max-w-[70%] ${isMe ? "items-end" : "items-start"}`}>
        <View
          className={`px-4 py-3 rounded-3xl ${
            isMe
              ? "bg-primary rounded-br-[4px]"
              : "bg-gray-100 rounded-bl-[4px]"
          }`}
        >
          {item.images && item.images.length > 0 && (
            <ImageGrid images={item.images} />
          )}
          {item.type === "audio" && item.mediaUrl && (
            <AudioPlayer
              uri={item.mediaUrl}
              duration={item.duration}
              isMe={isMe}
            />
          )}
          {item.text && (
            <CustomText
              className={`${isMe ? "text-white" : "text-gray-900"} ${item.type === "audio" ? "mt-1" : ""}`}
              size={14}
            >
              {item.text}
            </CustomText>
          )}
          <View
            className={`flex-row items-center mt-0.5 ${isMe ? "justify-end" : ""}`}
          >
            <CustomText
              className={`${isMe ? "text-white/70" : "text-gray-400"}`}
              size={12}
            >
              {item.time}
            </CustomText>
            {isMe && (
              <View className="ml-1 flex-row items-center">
                {item.status === "read" ? (
                  <>
                    <SeenIcon size={14} color="white" />
                    {item.readerAvatar && (
                      <View className="ml-1">
                        <Avatar
                          img={item.readerAvatar}
                          width={14}
                          height={14}
                          className="rounded-full"
                          innerClassName="rounded-full"
                        />
                      </View>
                    )}
                  </>
                ) : (
                  <SentIcon size={14} color="white" />
                )}
              </View>
            )}
          </View>
        </View>
      </View>

      {!isMe && (
        <>
          {item.role && item.showAvatar && (
            <View className=" pl-2">
              <View
              className={`mb-1 px-2 py-0.5 rounded-[2px] ${
                roleLabel.toLowerCase() === "seller"
                  ? "bg-[#E6F9EC]"
                  : roleLabel.toLowerCase() === "agent"
                    ? "bg-[#F1E2E2]"
                    : "bg-gray-100"
              }`}
            >
              <CustomText
                size={10}
                className={`font-bold capitalize ${
                  roleLabel.toLowerCase() === "seller"
                    ? "text-green-600"
                    : roleLabel.toLowerCase() === "agent"
                      ? "text-red-600"
                      : "text-gray-500"
                }`}
              >
                {roleLabel}
              </CustomText>
            </View>
            </View>
          )}

          <View className="flex-row items-center ml-2">
            <Pressable onPress={onReply} className="mr-3 opacity-60">
              <ReplyIcon size={16} color="#6B7280" />
            </Pressable>
            <Pressable onPress={onEmoji} className="opacity-60">
              <EmojiIcon size={16} color="#6B7280" />
            </Pressable>
          </View>
        </>
      )}

      {isMe && (
        <View className="relative ml-2 mt-auto w-8">
          {item.showAvatar && (
            <>
              <Avatar
                img={currentAvatar}
                width={32}
                height={32}
                className="rounded-full"
                innerClassName="rounded-full"
              />
              <View className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white" />
            </>
          )}
        </View>
      )}
    </View>
  );
};

export default MessageBubble;
