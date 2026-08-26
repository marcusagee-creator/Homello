import React from "react";
import { View, Pressable } from "react-native";
import { Bell, Search, Edit2 } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

interface SavedSearchCardProps {
  title: string;
  details: string;
  onEdit: () => void;
  onAlerts: () => void;
}

const SavedSearchCard: React.FC<SavedSearchCardProps> = ({
  title,
  details,
  onEdit,
  onAlerts,
}) => (
  <View className="bg-white rounded-2xl p-4 border border-black/15 mb-4">
    <View className="flex-row items-center mb-4">
      <View className="w-10 h-10 rounded-full bg-[#E7F2FF] items-center justify-center">
        <Search size={20} color="#0042FF" />
      </View>
      <View className="ml-3 flex-1">
        <CustomText className="text-gray-900 font-semibold">
          {title}
        </CustomText>
        <CustomText size={14} className="text-[#8D8F9F]">
          {details}
        </CustomText>
      </View>
    </View>
    <View className="flex-row gap-3">
      <Pressable
        onPress={onEdit}
        className="flex-1 flex-row items-center justify-center py-2.5 rounded-xl border border-[#D4D7DE]"
      >
        <Edit2 size={16} color="#4B5563" />
        <CustomText className="ml-2 text-gray-700 font-medium" size={14}>
          Edit Filters
        </CustomText>
      </Pressable>
      <Pressable
        onPress={onAlerts}
        className=" px-4 flex-row items-center justify-center py-2.5 rounded-xl bg-[#0039FF]"
      >
        <Bell size={16} color="white" />
        <CustomText className="ml-2 text-white font-medium">
          Alerts
        </CustomText>
      </Pressable>
    </View>
  </View>
);

export default SavedSearchCard;
