import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { Edit } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { useAuthStore } from "@/store/useAuthStore";

import { router } from "expo-router";

interface BioSectionProps {
  user?: any;
  allowEdit?: boolean;
}

const BioSection: React.FC<BioSectionProps> = ({
  user: propUser,
  allowEdit = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const authUser = useAuthStore((s) => s.user);
  const user = propUser || authUser;
  const bio = user?.userDetails?.bio || "No bio available.";

  return (
    <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)]  border border-black/15">
      <View className="flex-row items-center justify-between mb-4">
        <CustomText className="text-gray-900 font-bold" size="lg">
          {allowEdit ? "Bio" : `Get to know ${user?.firstName} ${user?.lastName}`}
        </CustomText>
        {allowEdit && (
          <Pressable
            onPress={() => router.push("/update-profile")}
            className="active:opacity-70"
          >
            <Edit size={20} color="#111827" />
          </Pressable>
        )}
      </View>

      <View>
        <CustomText
          size="sm"
          className="text-gray-600 leading-5"
          numberOfLines={isExpanded ? undefined : 4}
        >
          {bio}
        </CustomText>
        {bio.length > 150 && (
          <Pressable
            onPress={() => setIsExpanded(!isExpanded)}
            className="mt-2 active:opacity-70"
          >
            <CustomText size="sm" className="text-primary font-bold">
              {isExpanded ? "Show less" : "See more"}
            </CustomText>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default BioSection;
