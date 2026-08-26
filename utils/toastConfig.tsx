import { View } from "react-native";
import useInsets from "@/hooks/useInsets";

import CustomText from "@/components/text/CustomText";

export const toastConfig = {
  success: ({ text1, text2, showIcon, props }: any) => {
    const { top } = useInsets();
    const iconVisible = showIcon ?? props?.showIcon ?? true;
    return (
      <View
        style={{ paddingTop: top }}
        className=" z-[55] w-full shadow-[0px_5px_12px_rgba(0,0,0,0.1)]  px-4 "
      >
        <View className=" rounded-[20px] bg-white border-[#063A0D] border-l-[10px] flex-row items-center p-5 py-6 gap-2 w-full">
          <View className=" flex-1 w-full">
            <CustomText className=" text-[#063A0D]" size={14}>
              {text1}
            </CustomText>
            {text2 ? (
              <CustomText className=" text-[#0A0A0A] pt-2" size={10}>
                {text2}
              </CustomText>
            ) : null}
          </View>
        </View>
      </View>
    );
  },

  error: ({ text1, text2, showIcon, props }: any) => {
    const { top } = useInsets();
    const iconVisible = showIcon ?? props?.showIcon ?? true;
    return (
      <View
        style={{ paddingTop: top }}
        className=" z-[55] w-full shadow-[0px_5px_12px_rgba(0,0,0,0.1)]  px-4 "
      >
        <View className=" rounded-[20px] bg-white border-red-600 border-l-[10px] flex-row items-center p-5 py-6 gap-2 w-full">
          <View className=" flex-1 w-full">
            <CustomText className=" text-red-600" size={14}>
              {text1}
            </CustomText>
            {text2 ? (
              <CustomText className=" text-red-600 pt-2" size={10}>
                {text2}
              </CustomText>
            ) : null}
          </View>
        </View>
      </View>
    );
  },

  info: ({ text1, text2, showIcon, props }: any) => {
    const { top } = useInsets();
    const iconVisible = showIcon ?? props?.showIcon ?? true;
    return (
      <View
        style={{ paddingTop: top }}
        className=" z-[55] w-full shadow-[0px_5px_12px_rgba(0,0,0,0.1)]  px-4 "
      >
        <View className=" rounded-[20px] bg-white border-[#9333EA] border-l-[10px] flex-row items-center p-5 py-6 gap-2 w-full">
          <View className=" flex-1 w-full">
            <CustomText className=" text-[#333333]" size={14}>
              {text1}
            </CustomText>
            {text2 ? (
              <CustomText className=" text-[#6B7280] pt-2" size={10}>
                {text2}
              </CustomText>
            ) : null}
          </View>
        </View>
      </View>
    );
  },

  notify: ({ text1, text2, showIcon = true }: any) => {
    const { top } = useInsets();

    return (
      <View
        style={{ paddingTop: top }}
        className=" z-[55] w-full shadow-[0px_5px_12px_rgba(0,0,0,0.1)]  px-4 "
      >
        <View className=" rounded-[12px] bg-[#242C32] flex-row items-center p-5 py-6 gap-2 w-full">
          <View className=" flex-1 w-full">
            <CustomText className=" text-white" size={14}>
              {text1}
            </CustomText>
            {text2 ? (
              <CustomText className=" text-[#C8C5C5] pt-2" size={10}>
                {text2}
              </CustomText>
            ) : null}
          </View>
        </View>
      </View>
    );
  },
};
