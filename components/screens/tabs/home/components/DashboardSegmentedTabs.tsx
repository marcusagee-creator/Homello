import React from "react";
import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";
import { dashboardCardShadow, DASHBOARD_COLORS } from "./dashboardStyles";

export type SegmentedTab = {
  key: string;
  label: string;
};

type DashboardSegmentedTabsProps = {
  tabs: SegmentedTab[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
};

const DashboardSegmentedTabs = ({
  tabs,
  activeKey,
  onChange,
  className,
}: DashboardSegmentedTabsProps) => (
  <View
    className={cn("mx-5 mb-4 flex-row rounded-2xl p-1", className)}
    style={[
      { backgroundColor: "#E8ECF2" },
      dashboardCardShadow,
    ]}
  >
    {tabs.map((tab) => {
      const active = tab.key === activeKey;
      return (
        <Pressable
          key={tab.key}
          onPress={() => onChange(tab.key)}
          className={cn(
            "flex-1 items-center justify-center rounded-xl py-2.5",
            active && "bg-white",
          )}
          style={active ? dashboardCardShadow : undefined}
        >
          <CustomText
            className={cn(
              active ? "font-semibold text-black" : "font-medium text-black/50",
            )}
            size={14}
          >
            {tab.label}
          </CustomText>
        </Pressable>
      );
    })}
  </View>
);

export default DashboardSegmentedTabs;
