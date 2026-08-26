import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import HomeTabButton from "./HomeTabButton";

export type DashboardTab = {
  id: string;
  label: string;
  badge?: number;
  content: React.ReactNode;
};

type DashboardHorizontalTabsProps = {
  tabs: DashboardTab[];
  defaultTabId?: string;
};

const DashboardHorizontalTabs = ({
  tabs,
  defaultTabId,
}: DashboardHorizontalTabsProps) => {
  const { width: pageWidth } = useWindowDimensions();
  const pagerRef = useRef<ScrollView>(null);

  const resolvedDefaultIndex = tabs.findIndex((tab) => tab.id === defaultTabId);
  const defaultIndex = resolvedDefaultIndex >= 0 ? resolvedDefaultIndex : 0;

  const [activeIndex, setActiveIndex] = useState(defaultIndex);

  useEffect(() => {
    if (defaultIndex <= 0) return;
    requestAnimationFrame(() => {
      pagerRef.current?.scrollTo({
        x: defaultIndex * pageWidth,
        animated: false,
      });
    });
  }, [defaultIndex, pageWidth]);

  const goToTab = useCallback(
    (index: number) => {
      if (index < 0 || index >= tabs.length) return;
      setActiveIndex(index);
      pagerRef.current?.scrollTo({
        x: index * pageWidth,
        animated: true,
      });
    },
    [pageWidth, tabs.length],
  );

  const onPagerScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
      if (index >= 0 && index < tabs.length) {
        setActiveIndex(index);
      }
    },
    [pageWidth, tabs.length],
  );

  if (tabs.length === 0) return null;

  return (
    <View className="flex-1">
      <View className="mx-5 mb-1 flex-row border-b border-black/10">
        {tabs.map((tab, index) => (
          <HomeTabButton
            key={tab.id}
            label={tab.label}
            badge={tab.badge}
            isActive={activeIndex === index}
            onPress={() => goToTab(index)}
          />
        ))}
      </View>

      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        nestedScrollEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onPagerScrollEnd}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {tabs.map((tab) => (
          <View key={tab.id} style={{ width: pageWidth, flex: 1 }}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              contentContainerStyle={{ paddingTop: 4, paddingBottom: 28 }}
            >
              {tab.content}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default DashboardHorizontalTabs;
