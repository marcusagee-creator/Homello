import React, { useState } from "react";
import { View, Pressable, Image } from "react-native";
import { Star, MoreVertical } from "lucide-react-native";
import { useRouter } from "expo-router";
import CustomText from "@/components/text/CustomText";
import Avatar from "@/components/custom/Avatar";
import { cn } from "@/utils/cn";
import { Role } from "@/lib/graphql/graphql.schema";

const AGENT_BADGE = require("@/assets/images/agent-badge.png");

export interface Agent {
  id: string;
  name: string;
  agency: string;
  rating: number;
  reviewsCount: number;
  priceRange: {
    min: string;
    max: string;
  };
  teamSalesLast3Months: number;
  teamSalesInLocation: number;
  avatar?: string;
  isTopAgent?: boolean;
}

interface AgentCardProps {
  agent: Agent;
  onPress?: () => void;
  onMorePress?: () => void;
  isSelected?: boolean;
  dealId?: string;
}

const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  onPress,
  onMorePress,
  isSelected,
  dealId,
}) => {
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

  const handleMorePress = () => {
    setShowMenu(!showMenu);
    onMorePress?.();
  };

  const handleViewProfile = () => {
    setShowMenu(false);
    router.push({
      pathname: "/profile/[id]",
      params: {
        id: agent.id,
        role: Role.Agent,
        ...(dealId ? { dealId } : {}),
      },
    });
  };

  return (
    <View className="relative">
      <Pressable
        onPress={handleViewProfile}
        className={cn(
          "bg-white rounded-[28px] p-4 mb-4 border border-black/[15%] flex-row gap-4",
          isSelected && "border-primary",
        )}
      >
        <View className="relative">
          <Avatar
            img={agent.avatar}
            fullName={agent.name}
            width={80}
            height={80}
            className="rounded-full"
            innerClassName="rounded-full"
          />
          {agent.isTopAgent && (
            <View className="absolute  top-[40px] left-0 right-0 items-center">
              <Image
                source={AGENT_BADGE}
                className="w-[90px] h-[80px]"
                resizeMode="contain"
              />
            </View>
          )}
        </View>

        <View className="flex-1">
          <View className="flex-row justify-between items-start">
            <View>
              <CustomText className="font-bold text-black" size={18}>
                {agent.name}
              </CustomText>
              <CustomText className="text-[#757575]" size={14}>
                {agent.agency}
              </CustomText>
            </View>
            <View className="flex-row items-center gap-4">
              <View className="flex-row items-center gap-1">
                <CustomText className="font-medium text-black" size={14}>
                  {agent.rating.toFixed(1)}
                </CustomText>
                <Star size={14} color="#0039FF" fill="#0039FF" />
                <CustomText className="text-[#757575]" size={14}>
                  ({agent.reviewsCount})
                </CustomText>
              </View>
              <Pressable onPress={handleMorePress} className="p-1">
                <MoreVertical size={20} color="#000" />
              </Pressable>
            </View>
          </View>

          <View className="mt-3 gap-1">
            {agent.priceRange.min === "$0" && agent.priceRange.max === "$0" ? (
              <CustomText className="text-[#757575]" size={14}>
                No recent price range
              </CustomText>
            ) : (
              <CustomText className="font-bold text-black" size={14}>
                {agent.priceRange.min} - {agent.priceRange.max} price range
              </CustomText>
            )}

            {agent.teamSalesLast3Months > 0 && (
              <CustomText className="font-bold text-black" size={14}>
                {agent.teamSalesLast3Months} sale{agent.teamSalesLast3Months > 1 ? "s" : ""} last 3 months
              </CustomText>
            )}

            {agent.teamSalesInLocation > 0 && (
              <CustomText className="font-bold text-black" size={14}>
                {agent.teamSalesInLocation} sale{agent.teamSalesInLocation > 1 ? "s" : ""} in San Francisco
              </CustomText>
            )}
          </View>
        </View>
      </Pressable>

      {showMenu && (
        <View className="absolute right-4 top-12 bg-white rounded-[20px] shadow-[0px_5px_15px_rgba(0,0,0,0.1)] border border-black/5 z-50 p-2 min-w-[160px]">
          <Pressable
            onPress={handleViewProfile}
            className="p-3 active:bg-gray-50 rounded-lg"
          >
            <CustomText size={16} className="text-gray-700">
              View Profile
            </CustomText>
          </Pressable>
          <Pressable
            onPress={() => setShowMenu(false)}
            className="p-3 active:bg-gray-50 rounded-lg"
          >
            <CustomText size={16} className="text-gray-700">
              Add as your agent
            </CustomText>
          </Pressable>
          <Pressable
            onPress={() => setShowMenu(false)}
            className="p-3 active:bg-gray-50 rounded-lg"
          >
            <CustomText size={16} className="text-gray-700">
              Share profile
            </CustomText>
          </Pressable>
        </View>
      )}
    </View>
  );
};


export default AgentCard;
