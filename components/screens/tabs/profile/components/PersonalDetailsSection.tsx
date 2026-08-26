import React, { useMemo } from "react";
import { View } from "react-native";
import { Edit, Phone } from "lucide-react-native";
import UserIcon from "@/assets/icons/profile/UserIcon";
import LocationIcon from "@/assets/icons/profile/LocationIcon";
import EmailIcon from "@/assets/icons/profile/EmailIcon";
import CalendarIcon from "@/assets/icons/profile/CalendarIcon";
import CustomText from "@/components/text/CustomText";
import { useAuthStore } from "@/store/useAuthStore";
import { router } from "expo-router";
import moment from "moment";
import { Pressable } from "react-native";
import { formatPhoneNumber } from "@/utils/formatters";

const PersonalDetailsSection = () => {
  const user = useAuthStore((state) => state.user);

  const joinedDate = useMemo(() => {
    if (!user?.createdAt) return "Joined N/A";
    try {
      return `Joined ${moment(user.createdAt).format("Do MMMM, YYYY")}`;
    } catch (e) {
      return "Joined N/A";
    }
  }, [user?.createdAt]);

  const userAddress = useMemo(() => {
    // 1. Try pre-qualification target location
    const targetLocation = user?.userDetails?.preQualificationDetails?.targetLocation;
    if (targetLocation) return targetLocation;

    // 2. Try preferred locations
    const locations = user?.preferences?.preferredLocations;
    if (locations && locations.length > 0 && locations[0]?.address) {
      return locations[0].address;
    }

    // 3. Try user details address
    const address = user?.userDetails?.address;
    if (address?.city && address?.state) {
      return `${address.city}, ${address.state}`;
    }

    return "Location N/A";
  }, [user]);

  return (
    <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)]  border border-black/15">
      <View className="flex-row items-center mb-5">
        <UserIcon size={20} color="#111827" />
        <CustomText className="ml-2 text-gray-900 font-bold">
          Personal Details
        </CustomText>
      </View>

      <Pressable
        onPress={() => router.push("/update-profile")}
        className="absolute top-5 right-5 active:opacity-70"
      >
        <Edit size={20} color="#111827" />
      </Pressable>

      <View className="gap-4">
        <View className="flex-row items-center">
          <LocationIcon size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            {userAddress}
          </CustomText>
        </View>
        <View className="flex-row items-center">
          <Phone size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            {user?.phone ? formatPhoneNumber(user.phone) : "Phone N/A"}
          </CustomText>
        </View>
        <View className="flex-row items-center">
          <EmailIcon size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            {user?.email || "Email N/A"}
          </CustomText>
        </View>
        <View className="flex-row items-center">
          <CalendarIcon size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            {joinedDate}
          </CustomText>
        </View>
      </View>
    </View>
  );
};

export default PersonalDetailsSection;
