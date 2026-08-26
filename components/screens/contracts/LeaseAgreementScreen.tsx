import React from "react";
import {
  View,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Check } from "lucide-react-native";
import { useRouter } from "expo-router";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { cn } from "@/utils/cn";
import { BlurView } from "expo-blur";
import { useQuery } from "@tanstack/react-query";
import { propertyService } from "@/lib/services/propertyService";
import { useBookmarks } from "@/hooks/useBookmarks";
import HeartIcon from "@/assets/icons/home/HeartIcon";
import PDFIcon from "@/assets/icons/PDFIcon";
import ShareOutlineIcon from "@/assets/icons/ShareOutlineIcon";
import ExclaimationCircleIcon from "@/assets/icons/ExclaimationCircleIcon";

const LeaseAgreementScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [agreed, setAgreed] = React.useState(false);
  const { toggleBookmark, isBookmarked, isPending } = useBookmarks();

  const id = "1157475396";
  const isFavorite = isBookmarked(id);

  const handleToggleBookmark = (e: any) => {
    e.stopPropagation();
    toggleBookmark(id);
  };
  const { data: listing, isLoading } = useQuery({
    queryKey: ["property", id],
    queryFn: async () => {
      const result = await propertyService.getById(id as string);
      const data = result.item;
      if (!data) return null;
      const imageUrl = data.photos?.[0] ?? null;
      const cityParts = [
        data.address?.city ?? "",
        data.address?.state ?? "",
      ].filter(Boolean);
      const city = cityParts.join(", ");

      return {
        id: data.id ?? "",
        price: data.price ?? 0,
        address: data.address?.streetAddress ?? "",
        city,
        image: imageUrl,
        description: data.description ?? undefined,
      };
    },
  });

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#0039FF" />
      </View>
    );
  }

  if (!listing) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <CustomText>Property not found</CustomText>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#C4C4C4]">
      <View style={{ paddingTop: insets.top }} className="bg-white">
        {/* Top Navigation Header */}
        <View className="flex-row items-center px-4 py-4 gap-3">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 border border-[#0000001A] rounded-full items-center justify-center"
          >
            <ChevronLeft size={24} color="#000000" />
          </Pressable>
          <CustomText className="font-bold" size={18}>
            Lease Agreement
          </CustomText>
        </View>
      </View>

      <ScrollView
        className="flex-1 bg-white"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Property Summary Section */}
        <View className="px-4 mt-6">
          <CustomText className="font-bold mb-3" size={18}>
            Property summary
          </CustomText>
          <View className="bg-white rounded-[28px] p-3 flex-row gap-[10px] shadow-[0px_5px_15px_rgba(0,0,0,0.1)]">
            <View className="w-[160px] h-[100px] rounded-[12px] overflow-hidden relative">
              {listing.image && (
                <Image
                  source={{ uri: listing.image }}
                  className="w-full h-full"
                />
              )}
              <Pressable
                onPress={handleToggleBookmark}
                disabled={isPending}
                className="absolute top-2 right-2"
              >
                <BlurView
                  intensity={24}
                  tint="light"
                  className="w-10 h-10 rounded-full bg-white items-center justify-center bg-white/88 overflow-hidden"
                >
                  <HeartIcon
                    size={22}
                    color={"#ffffff"}
                    fill={isFavorite ? "#0039FF" : "none"}
                  />
                </BlurView>
              </Pressable>
              <View className="absolute bottom-2 left-0 right-0 flex-row justify-center gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <View
                    key={i}
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      i === 1 ? "bg-white" : "bg-white/50",
                    )}
                  />
                ))}
              </View>
            </View>
            <View className="flex-1 justify-center py-1">
              <CustomText className="font-medium leading-[16.94px]" size={14}>
                {listing.address}
              </CustomText>
              <CustomText
                className="text-[#757575] leading-[16.94px]"
                size={14}
              >
                {listing.city}
              </CustomText>
              <View className="mt-1">
                <CustomText
                  className="text-[#757575] leading-[16.94px]"
                  size={14}
                >
                  Monthly Rent
                </CustomText>
                <CustomText className="font-bold leading-[21.78px]" size={18}>
                  ${listing.price.toLocaleString()}
                </CustomText>
              </View>
            </View>
          </View>
        </View>

        {/* Document Preview Section */}
        <View className="px-4 mt-6">
          <CustomText className="font-bold mb-3" size={18}>
            Document Preview
          </CustomText>
          <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.1)]">
            <CustomText className="font-bold text-center mb-4" size={18}>
              Lease Agreement
            </CustomText>
            <CustomText className="text-black" size={14}>
              {listing.description ||
                "Lorem ipsum dolor sit amet consectetur. Malesuada mattis eu et ut a dictumst auctor. Et eget ut erat et imperdiet in. Ornare dictum lectus nunc eleifend enim. Ut vel arcu habitant in pulvinar ac sodales ut. Augue velit commodo dictumst auctor. Et eget ut erat et imperdiet in. Ornare dictum lectus nunc eleifend enim."}
            </CustomText>
          </View>
        </View>

        {/* Document Actions */}
        <View className="flex-row px-4 max-w-[95%] mx-auto mt-6 gap-[19px]">
          {[
            { label: "Download\nPDF", icon: PDFIcon },
            { label: "Share", icon: ShareOutlineIcon },
            { label: "Request\nClarification", icon: ExclaimationCircleIcon },
          ].map((action, index) => (
            <Pressable
              key={index}
              className="flex-1 bg-white border-[2px] border-primary/[42%] rounded-[15px] py-2 items-center justify-center"
            >
              <action.icon size={24} color="#0039FF" />
              <CustomText
                className="text-center mt-2 text-primary font-medium"
                size={12}
              >
                {action.label}
              </CustomText>
            </Pressable>
          ))}
        </View>

        {/* Agreement Checkbox */}
        <Pressable
          onPress={() => setAgreed(!agreed)}
          className="flex-row  items-center px-4 mt-6 gap-[11px]"
        >
          <View
            className={cn(
              "w-5 h-5 rounded-[4px] items-center justify-center border",
              agreed
                ? "bg-[#0039FF] border-[#0039FF]"
                : "bg-white border-[#0039FF]",
            )}
          >
            {agreed && <Check size={14} color="white" />}
          </View>
          <CustomText className="flex-1 text-[#000000]" size={14}>
            I have read and agree to the lease agreement terms
          </CustomText>
        </Pressable>

        {/* Primary Action Buttons */}
        <View
          style={{ paddingBottom: insets.bottom + 20 }}
          className=" pt-12 bottom-0 left-0 right-0 px-4 bg-white  border-t border-[#0000000D]"
        >
          <CustomButton
            label="Sign Lease"
            disabled={!agreed}
            textClassName="font-medium text-[16px]"
          />

          <CustomButton
            label="Save and Review later"
            disabled={!agreed}
            className="border border-[#0000001A] bg-transparent"
            textClassName="font-medium text-black"
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default LeaseAgreementScreen;
