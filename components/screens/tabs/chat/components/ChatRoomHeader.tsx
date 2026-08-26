import React, { useState, useRef, useCallback } from "react";
import { View, Pressable, Modal, Dimensions } from "react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import BackIcon from "@/assets/icons/BackIcon";
import MoreIcon from "@/assets/icons/chat/MoreIcon";
import Avatar from "@/components/custom/Avatar";
import TrashIcon from "@/assets/icons/chat/TrashIcon";

interface ChatRoomHeaderProps {
  name: string;
  avatar?: string;
  isOnline?: boolean;
  isTyping?: boolean;
  propertyId?: string;
  isGroup?: boolean;
  participants?: { url: string | null; name: string }[];
  otherParticipantId?: string | null;
  conversationId?: string | null;
  onBlockUser?: () => void;
  onUnblockUser?: () => void;
  onLeaveGroup?: () => void;
  isBlocked?: boolean;
}

const MENU_WIDTH = 170;

const ChatRoomHeader = ({
  name,
  avatar,
  isOnline,
  isTyping,
  isGroup,
  participants,
  otherParticipantId,
  conversationId,
  onBlockUser,
  onUnblockUser,
  onLeaveGroup,
  isBlocked = false,
}: ChatRoomHeaderProps) => {
  const { top } = useInsets();
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const moreButtonRef = useRef<View>(null);

  const onMorePress = useCallback(() => {
    moreButtonRef.current?.measureInWindow((x, y, width, height) => {
      const { width: screenWidth } = Dimensions.get("window");
      setMenuPosition({
        top: y + height + 8,
        left: Math.min(x + width - MENU_WIDTH, screenWidth - 16),
      });
      setIsMenuVisible(true);
    });
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuVisible(false);
  }, []);

  const handleBlockUser = useCallback(() => {
    closeMenu();
    onBlockUser?.();
  }, [closeMenu, onBlockUser]);

  const handleUnblockUser = useCallback(() => {
    closeMenu();
    onUnblockUser?.();
  }, [closeMenu, onUnblockUser]);

  const handleLeaveGroup = useCallback(() => {
    closeMenu();
    onLeaveGroup?.();
  }, [closeMenu, onLeaveGroup]);

  return (
    <View
      style={{
        paddingTop: top + 20,
      }}
      className="flex-row items-center px-4 py-3 border-b border-black/10 bg-white"
    >
      <Pressable
        onPress={() => router.back()}
        className="w-10 h-10 items-center justify-center rounded-full active:bg-gray-50 mr-1"
      >
        <BackIcon size={24} color="#111827" />
      </Pressable>

      <View className="flex-row flex-1 pr-4 items-center ml-1">
        <View className="relative">
          <Avatar
            img={avatar}
            fullName={name}
            width={40}
            height={40}
            className="rounded-full"
            innerClassName="rounded-full"
          />
          {!isGroup && isOnline && (
            <View className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#008205] border-2 border-white" />
          )}
        </View>
        <View className="ml-3  flex-1">
          <CustomText
            className="text-gray-900 w-[80%] font-bold line-clamp-1"

            size={16}
          >
            {name}
          </CustomText>
          {isGroup && participants && participants.length > 0 ? (
            <View className="flex-row items-center mt-1">
              <View className="flex-row items-center">
                {participants.slice(0, 3).map((p, i) => (
                  <View
                    key={i}
                    style={{ marginLeft: i === 0 ? 0 : -10, zIndex: 10 - i }}
                    className="border bg-white border-white rounded-full overflow-hidden"
                  >
                    <Avatar
                      img={p.url ?? undefined}
                      fullName={p.name}
                      className="rounded-full w-[20px] h-[20px]"
                      innerClassName=" w-[20px] h-[20px]"
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <CustomText
              className={isTyping ? "text-blue-500" : "text-[#008205]"}
              size={12}
            >
              {isTyping ? "Typing..." : isOnline ? "Online" : "Offline"}
            </CustomText>
          )}
        </View>
      </View>

      <View ref={moreButtonRef} collapsable={false}>
        <Pressable
          onPress={onMorePress}
          className="w-10 h-10 items-center justify-center rounded-full border border-black/10 active:bg-gray-50"
        >
          <MoreIcon size={20} color="#000000" />
        </Pressable>
      </View>

      <Modal
        visible={isMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable className="flex-1" onPress={closeMenu}>
          <View
            style={{
              position: "absolute",
              top: menuPosition.top,
              left: menuPosition.left,
              width: MENU_WIDTH,
              shadowColor: "#000000",
              shadowOpacity: 0.05,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 4 },
              elevation: 5,
            }}
          >
            <View className="bg-white rounded-2xl border border-black/5 overflow-hidden">
              {!isGroup && otherParticipantId && (
                <>
                  {!isBlocked ? (
                    <Pressable
                      onPress={handleBlockUser}
                      className="flex-row items-center px-4 py-3 active:bg-gray-50"
                    >
                      <TrashIcon size={20} color="#EF4444" />
                      <CustomText className="ml-3 text-red-600 font-medium">
                        Block User
                      </CustomText>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={handleUnblockUser}
                      className="flex-row items-center px-4 py-3 active:bg-gray-50"
                    >
                      <TrashIcon size={20} color="#10B981" />
                      <CustomText className="ml-3 text-green-600 font-medium">
                        Unblock User
                      </CustomText>
                    </Pressable>
                  )}
                  <View className="h-[1px] bg-black/5 mx-4" />
                </>
              )}

              {isGroup && conversationId && (
                <Pressable
                  onPress={handleLeaveGroup}
                  className="flex-row items-center px-4 py-3 active:bg-gray-50"
                >
                  <TrashIcon size={20} color="#EF4444" />
                  <CustomText className="ml-3 text-red-600 font-medium">
                    Leave Group
                  </CustomText>
                </Pressable>
              )}
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default ChatRoomHeader;
