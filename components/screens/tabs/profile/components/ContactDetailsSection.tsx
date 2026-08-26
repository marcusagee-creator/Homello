import React, { useMemo } from "react";
import { View, Pressable } from "react-native";
import { 
  Phone, 
  Edit, 
  Contact 
} from "lucide-react-native";
import EmailIcon from "@/assets/icons/profile/EmailIcon";
import LocationIcon from "@/assets/icons/profile/LocationIcon";
import CalendarIcon from "@/assets/icons/profile/CalendarIcon";
import CustomText from "@/components/text/CustomText";
import { useAuthStore } from "@/store/useAuthStore";
import { router } from "expo-router";
import moment from "moment";
import { formatPhoneNumber } from "@/utils/formatters";

interface ContactDetailsSectionProps {
  user?: any;
  allowEdit?: boolean;
}

const ContactDetailsSection: React.FC<ContactDetailsSectionProps> = ({
  user: propUser,
  allowEdit = true,
}) => {
  const authUser = useAuthStore((state) => state.user);
  const user = propUser || authUser;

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
    <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)]  border border-black/15 relative">
      <View className="flex-row items-center justify-between mb-5">
        <View className="flex-row items-center">
          <Phone size={20} color="#111827" />
          <CustomText className="ml-2 text-gray-900 font-bold">
            Contact Details
          </CustomText>
        </View>
        {allowEdit && (
          <Pressable
            onPress={() => router.push("/update-profile")}
            className="active:opacity-70"
          >
            <Edit size={20} color="#111827" />
          </Pressable>
        )}
      </View>

      <View className="gap-4">
        <Pressable className="flex-row items-center active:opacity-70">
          <Contact size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            View Licence Information
          </CustomText>
        </Pressable>

        <View className="flex-row items-center">
          <EmailIcon size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            {user?.email || "Email N/A"}
          </CustomText>
        </View>

        <View className="flex-row items-center">
          <Phone size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            {user?.phone ? formatPhoneNumber(user.phone) : "Phone N/A"}
          </CustomText>
        </View>

        <View className="flex-row items-center">
          <LocationIcon size={18} color="#8E9BAE" />
          <CustomText size="sm" className="ml-3 text-gray-500">
            {userAddress}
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

export default ContactDetailsSection;
