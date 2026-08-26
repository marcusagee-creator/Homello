import React from "react";
import { Pressable, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

type DashboardListRowProps = {
  title: string;
  subtitle?: string;
  meta?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  showChevron?: boolean;
};

const DashboardListRow = ({
  title,
  subtitle,
  meta,
  onPress,
  right,
  showChevron = true,
}: DashboardListRowProps) => {
  const content = (
    <View className="mx-5 mb-2.5 flex-row items-center border border-[#00000012] rounded-[14px] px-3.5 py-3.5 bg-white">
      <View className="flex-1 pr-2">
        <CustomText className="font-semibold text-black" size={14} numberOfLines={1}>
          {title}
        </CustomText>
        {subtitle ? (
          <CustomText className="text-black/45 mt-0.5" size={12} numberOfLines={1}>
            {subtitle}
          </CustomText>
        ) : null}
        {meta ? (
          <View className="mt-1.5 self-start px-2 py-0.5 rounded-full bg-black/[0.05]">
            <CustomText className="text-black/55 font-medium" size={11}>
              {meta}
            </CustomText>
          </View>
        ) : null}
      </View>
      {right}
      {showChevron && onPress ? (
        <ChevronRight size={18} color="#B0B0B0" />
      ) : null}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }

  return content;
};

export default DashboardListRow;
