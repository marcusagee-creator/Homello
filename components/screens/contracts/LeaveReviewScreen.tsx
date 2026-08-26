import React, { useState } from "react";
import { View, Pressable, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { cn } from "@/utils/cn";
import StarSharpIcon from "@/assets/icons/StarSharpIcon";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";

const LeaveReviewScreen = () => {
  const insets = useSafeAreaInsets();

  const [rating, setRating] = useState(4);
  const [followUp, setFollowUp] = useState<boolean | null>(true);

  return (
    <CustomKeyBoardView contentPaddingBottom={insets.bottom + 120}>
      <View style={{ height: insets.top }} className="bg-white" />

      <View className="px-4 mt-8 flex-1">
        <View className="gap-[11px] mb-8">
          <CustomText className="font-semibold text-black" size={30}>
            Wait! Don’t go yet
          </CustomText>
          <CustomText className="text-[#000000CC]" size={16}>
            How well can you rate your experience on this contract
          </CustomText>
        </View>

        {/* Rating Stars */}
        <View className="flex-row gap-[7px] mb-10">
          {[1, 2, 3, 4, 5].map((star) => (
            <Pressable key={star} onPress={() => setRating(star)}>
              <StarSharpIcon
                size={45}
                color="#0039FF"
                fill={star <= rating ? "#0039FF" : "none"}
              />
            </Pressable>
          ))}
        </View>

        {/* Feedback Text Area */}
        <View className="gap-[10px] mb-10">
          <CustomText className="text-[#000000CC]" size={16}>
            Can you briefly describe your experience on this contract?
          </CustomText>
          <TextInput
            placeholder="There’s more..."
            className="p-4 border border-[#0000001A] rounded-[12px] h-[150px] text-left align-top bg-white"
            multiline
          />
        </View>

        {/* Follow-up Question */}
        <View className="gap-[10px] mb-10">
          <CustomText className="text-[#000000CC]" size={16}>
            May we follow you up on your feedback?
          </CustomText>
          <View className="flex-row gap-8">
            <Pressable
              onPress={() => setFollowUp(true)}
              className="flex-row items-center gap-2.5"
            >
              <View
                className={cn(
                  "w-5 h-5 rounded-full border items-center justify-center",
                  followUp === true ? "border-[#0039FF]" : "border-[#0000001A]",
                )}
              >
                {followUp === true && (
                  <View className="w-2.5 h-2.5 rounded-full bg-[#0039FF]" />
                )}
              </View>
              <CustomText className="text-[#000000]" size={16}>
                Yes
              </CustomText>
            </Pressable>

            <Pressable
              onPress={() => setFollowUp(false)}
              className="flex-row items-center gap-2.5"
            >
              <View
                className={cn(
                  "w-5 h-5 rounded-full border items-center justify-center",
                  followUp === false
                    ? "border-[#0039FF]"
                    : "border-[#0000001A]",
                )}
              >
                {followUp === false && (
                  <View className="w-2.5 h-2.5 rounded-full bg-[#0039FF]" />
                )}
              </View>
              <CustomText className="text-[#000000]" size={16}>
                No
              </CustomText>
            </Pressable>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-2.5 mt-auto">
          <CustomButton
            label="Cancel"
            className="flex-1 mb-0  border border-[#0000001A] bg-transparent "
            textClassName=" text-black"
          />
          <CustomButton
            label="Submit"
            className="flex-1 mb-0 "
            textClassName=""
          />
        </View>
      </View>
    </CustomKeyBoardView>
  );
};

export default LeaveReviewScreen;
