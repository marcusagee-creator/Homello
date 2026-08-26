import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { ChevronDown } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

export type HomeDetailsSection = {
  key: string;
  title: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
  groups: {
    title: string;
    items: { label: string; value?: string }[];
  }[];
};

type Props = {
  sections: HomeDetailsSection[];
  defaultOpenKeys?: string[];
  variant?: "section" | "embedded";
  title?: string;
};

export default function HomeDetailsAccordion({
  sections,
  defaultOpenKeys,
  variant = "section",
  title = "Home Details",
}: Props) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(
    () => {
      const keys = defaultOpenKeys ?? sections.map((s) => s.key);
      return Object.fromEntries(keys.map((k) => [k, true]));
    },
  );

  const content = (
    <View className="mt-4 rounded-[20px] overflow-hidden border border-black/10 bg-white">
      {sections.map((section, idx) => {
        const isOpen = !!openSections[section.key];
        return (
          <View
            key={section.key}
            className={idx === 0 ? "" : "border-t border-black/10"}
          >
            <Pressable
              className="px-4 py-4 flex-row items-center justify-between"
              onPress={() =>
                setOpenSections((prev) => ({
                  ...prev,
                  [section.key]: !prev[section.key],
                }))
              }
            >
              <View className="flex-row items-center gap-3">
                <View className=" opacity-60">
                  <section.Icon size={18} color="#000000" />
                </View>
                <CustomText className="text-black/60 font-medium" size={15}>
                  {section.title}
                </CustomText>
              </View>
              <ChevronDown
                size={18}
                color="#6B7280"
                style={{
                  transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
                }}
              />
            </Pressable>

            {isOpen ? (
              <View className="px-4 pb-4">
                {section.groups.map((group, groupIndex) => (
                  <View
                    key={`${section.key}-${group.title}`}
                    className={groupIndex === 0 ? "" : "mt-5"}
                  >
                    <CustomText className="text-black font-medium" size={14}>
                      {group.title}
                    </CustomText>
                    <View className="mt-2 gap-2">
                      {group.items.map((item) => (
                        <View
                          key={`${section.key}-${group.title}-${item.label}`}
                          className="flex-row"
                        >
                          <CustomText className="text-black/40 mr-2" size={14}>
                            •
                          </CustomText>
                          <CustomText
                            className="text-black/60 flex-1"
                            size={14}
                          >
                            {item.value
                              ? `${item.label}: ${item.value}`
                              : item.label}
                          </CustomText>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );

  if (variant === "embedded") return content;

  return (
    <View className="px-5 pt-8">
      <CustomText className="text-black font-semibold" size={18}>
        {title}
      </CustomText>
      {content}
    </View>
  );
}
