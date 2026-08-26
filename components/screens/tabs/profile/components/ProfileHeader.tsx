
import React, { useMemo } from "react";
import { View, Pressable } from "react-native";
import LocationIcon from "@/assets/icons/profile/LocationIcon";
import CustomText from "@/components/text/CustomText";
import EditOutlineIcon from "@/assets/icons/EditOutlineIcon";
import { useAuthStore } from "@/store";
import Avatar from "@/components/custom/Avatar";

import { router } from "expo-router";

interface ProfileHeaderProps {
  user?: any;
  allowEdit?: boolean;
  onSendMessage?: () => void;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  user: propUser,
  allowEdit = true,
  onSendMessage,
}) => {
  const authUser = useAuthStore((s) => s.user);
  const user = propUser || authUser;

  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const avatarUrl = user?.profileImage?.url ?? undefined;

  const subtitle = useMemo(() => {
    // 1. Try pre-qualification target location
    const targetLocation =
      user?.userDetails?.preQualificationDetails?.targetLocation;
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
    if (address?.streetAddress) return address.streetAddress;

    return "—";
  }, [user]);

  return (
    <View className="bg-white rounded-[16px] px-8 py-8 items-center  shadow-[0px_5px_7px_rgba(0,0,0,0.1)] border border-border">
      <Avatar
        img={avatarUrl}
        alt={name}
        fullName={name}
        width={112}
        height={112}
        className="-mt-20 border-4 border-white bg-gray-200 rounded-full"
        innerClassName="rounded-full h-[112px] w-[112px]"
      />
      <CustomText className="mt-4 text-black text-[22px] font-bold">
        {name}
      </CustomText>
      <View className="flex-row items-start justify-center mt-2 px-4">
        <View className="pt-0.5">
          <LocationIcon size={20} color="#8E9BAE" />
        </View>
        <CustomText className="ml-1 text-[#8E9BAE] text-[16px] text-center">
          {subtitle}
        </CustomText>
      </View>

      <View className="w-full mt-8 gap-4">
        {allowEdit ? (
          <Pressable
            onPress={() => router.push("/update-profile")}
            className="w-full gap-2 h-[50px] bg-primary rounded-full flex-row items-center justify-center active:opacity-80"
          >
            <EditOutlineIcon size={22} color="#FFFFFF" className="mr-3" />
            <CustomText className="text-white text-[18px] font-semibold">
              Edit profile
            </CustomText>
          </Pressable>
        ) : (
          <Pressable
            onPress={onSendMessage}
            className="w-full h-[50px] bg-primary rounded-full flex-row items-center justify-center active:opacity-80"
          >
            <CustomText className="text-white font-semibold" size={16}>
              Send Message
            </CustomText>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default ProfileHeader;



// import React from "react";
// import { View, Pressable } from "react-native";
// import LocationIcon from "@/assets/icons/profile/LocationIcon";
// import CustomText from "@/components/text/CustomText";
// import EditOutlineIcon from "@/assets/icons/EditOutlineIcon";
// import ShareIcon from "@/assets/icons/listing/ShareIcon";
// import { useAuthStore } from "@/store";
// import Avatar from "@/components/custom/Avatar";
// import { cn } from "@/utils/cn";

// interface ProfileHeaderProps {
//   user?: any;
//   allowEdit?: boolean;
// }

// const ProfileHeader: React.FC<ProfileHeaderProps> = ({
//   user: propUser,
//   allowEdit = true,
// }) => {
//   const authUser = useAuthStore((s) => s.user);
//   const user = propUser || authUser;

//   const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
//   const avatarUrl = user?.profileImage?.url ?? undefined;
//   const subtitle =
//     user?.userDetails?.address?.streetAddress ??
//     user?.userDetails?.address?.city ??
//     user?.userDetails?.address?.state ??
//     "—";

//   return (
//     <View className="bg-white rounded-[16px] px-8 py-8 items-center  shadow-[0px_5px_7px_rgba(0,0,0,0.1)] border border-border">
//       <Avatar
//         img={avatarUrl}
//         alt={name}
//         fullName={name}
//         width={112}
//         height={112}
//         className="-mt-20 border-4 border-white bg-gray-200 rounded-full"
//         innerClassName="rounded-full h-[112px] w-[112px]"
//       />
//       <CustomText className="mt-4 text-black text-[22px] font-bold">
//         {name}
//       </CustomText>
//       <View className="flex-row items-center mt-2">
//         <LocationIcon size={20} color="#8E9BAE" />
//         <CustomText className="ml-2 text-[#8E9BAE] text-[16px]">
//           {subtitle}
//         </CustomText>
//       </View>

//       <View className="w-full mt-8 gap-4">
//         <View
//           className={cn(
//             allowEdit ? "gap-4 flex-col " : "gap-3 flex-row",
//           )}
//         >
//           {allowEdit ? (
//             <Pressable className="w-full  gap-2 h-[50px] bg-primary rounded-full flex-row items-center justify-center active:opacity-80">
//               <EditOutlineIcon size={22} color="#FFFFFF" className="mr-3" />
//               <CustomText className="text-white text-[18px] font-semibold">
//                 Edit profile
//               </CustomText>
//             </Pressable>
//           ) : (
//             <Pressable className="flex-1 gap-2 h-[50px] bg-primary rounded-full flex-row items-center justify-center active:opacity-80">
//               <CustomText
//                 className="text-white font-semibold"
//                 size={!allowEdit ? 14 : 16}
//               >
//                 Send Message
//               </CustomText>
//             </Pressable>
//           )}

//           <Pressable
//             className={cn(
//               !allowEdit ? "w-full max-w-[35%]" : "",
//               " h-[50px] gap-2 bg-white border border-primary rounded-full flex-row items-center justify-center active:bg-gray-50",
//             )}
//           >
//             <ShareIcon
//               size={!allowEdit ? 18 : 22}
//               color="#0039FF"
//               className="mr-3"
//             />
//             <CustomText
//               className="text-primary font-semibold"
//               size={!allowEdit ? 14 : 16}
//             >
//               Share {allowEdit ? "Profile" : ""}
//             </CustomText>
//           </Pressable>
//         </View>

//         {!allowEdit && (
//           <Pressable className="w-full h-[50px] border border-primary rounded-full items-center justify-center active:bg-primary/5">
//             <CustomText className="text-primary font-bold" size={16}>
//               Add as your agent
//             </CustomText>
//           </Pressable>
//         )}
//       </View>
//     </View>
//   );
// };

// export default ProfileHeader;
