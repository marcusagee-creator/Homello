import React from "react";
import { View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

export type StatItem = {
  label: string;
  value: string | number;
  icon?: LucideIcon;
};

type StatStripProps = {
  items: StatItem[];
  layout?: "strip" | "grid";
};

const StatCell = ({
  item,
  borderedRight,
  borderedBottom,
}: {
  item: StatItem;
  borderedRight?: boolean;
  borderedBottom?: boolean;
}) => {
  const Icon = item.icon;

  return (
    <View
      className={`flex-1 ${borderedRight ? "border-r border-[#00000012]" : ""} ${
        borderedBottom ? "border-b border-[#00000012]" : ""
      }`}
    >
      <View className="flex-row items-start gap-3 py-2 px-2">
        <View className="flex-1">
          <CustomText className="text-black" size={14} numberOfLines={2}>
            {item.label}
          </CustomText>
          <CustomText className="font-bold text-black" size={14}>
            {item.value}
          </CustomText>
        </View>
      </View>
    </View>
  );
};

const StatGrid = ({ items }: { items: StatItem[] }) => {
  const rows = [items.slice(0, 2), items.slice(2, 4)];

  return (
    <View className="mx-5 mb-4 border border-[#00000012] rounded-[16px] overflow-hidden bg-white">
      {rows.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} className="flex-row">
          {row.map((item, colIndex) => (
            <StatCell
              key={item.label}
              item={item}
              borderedRight={colIndex === 0}
              borderedBottom={rowIndex === 0}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const StatStrip = ({ items, layout = "strip" }: StatStripProps) => {
  if (items.length === 0) return null;

  if (layout === "grid") {
    return <StatGrid items={items} />;
  }

  return (
    <View className="mx-5 mb-4 flex-row border border-[#0000001A] rounded-[12px] overflow-hidden">
      {items.map((item, index) => (
        <View
          key={item.label}
          className={`flex-1 py-3 px-2 items-center ${
            index < items.length - 1 ? "border-r border-[#0000001A]" : ""
          }`}
        >
          <CustomText className="font-bold text-black" size={18}>
            {item.value}
          </CustomText>
          <CustomText className="text-black/45 mt-0.5 text-center" size={12}>
            {item.label}
          </CustomText>
        </View>
      ))}
    </View>
  );
};

export default StatStrip;
