import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { ChevronDown, type LucideIcon } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

type DashboardSectionProps = {
  title: string;
  icon?: LucideIcon;
  count?: number;
  seeAllLabel?: string;
  onSeeAll?: () => void;
  children: React.ReactNode;
  className?: string;
  /** When false, section starts collapsed. Default: true (expanded). */
  defaultExpanded?: boolean;
  collapsible?: boolean;
};

const DashboardSection = ({
  title,
  icon: Icon,
  count,
  seeAllLabel = "See all",
  onSeeAll,
  children,
  className = "",
  defaultExpanded = true,
  collapsible = true,
}: DashboardSectionProps) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const toggleExpanded = () => {
    if (!collapsible) return;
    setExpanded((prev) => !prev);
  };

  return (
    <View className={`mb-6 ${className}`}>
      <View className="px-5 mb-3 flex-row items-center justify-between">
        <Pressable
          onPress={toggleExpanded}
          disabled={!collapsible}
          className="flex-row items-center gap-2.5 flex-1 pr-3"
          hitSlop={4}
        >
          {Icon ? <Icon size={16} color="#1A1A1A" strokeWidth={2} /> : null}
          <View className="flex-row items-center gap-2 flex-shrink">
            <CustomText className="font-bold text-black" size={16}>
              {title}
            </CustomText>
            {typeof count === "number" ? (
              <CustomText className="text-black/60 font-medium" size={12}>
                {count}
              </CustomText>
            ) : null}
          </View>
          {collapsible ? (
            <View
              style={{
                transform: [{ rotate: expanded ? "180deg" : "0deg" }],
              }}
            >
              <ChevronDown size={16} color="#606060" strokeWidth={2} />
            </View>
          ) : null}
        </Pressable>
        {onSeeAll ? (
          <Pressable onPress={onSeeAll} hitSlop={8}>
            <CustomText className="text-black/45" size={13}>
              {seeAllLabel}
            </CustomText>
          </Pressable>
        ) : null}
      </View>
      {expanded ? children : null}
    </View>
  );
};

export default DashboardSection;
