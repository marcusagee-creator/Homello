import React from "react";
import { View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import PropertyListItem from "./item/PropertyListItem";
import { useRecentlyViewedStore } from "@/store";
import type { Property } from "@/types/property";

const RecentPropertyList: React.FC = () => {
  const items = useRecentlyViewedStore((s) => s.items);

  const handlePress = (item: Property) => {
    router.navigate({
      pathname: `/listing/[id]`,
      params: { id: item.id, isMls: item.isMls ? "true" : "false" },
    });
  };

  const renderHeader = () => (
    <View className="pt-4 px-5">
      <CustomText className="font-bold text-black text-xl mb-4">
        Recently Viewed
      </CustomText>
    </View>
  );

  if (items.length === 0) {
    return (
      <View className="flex-1 px-5 pt-4">
        {renderHeader()}
        <CustomText className="text-black/45" size={14}>
          Homes you open will show up here.
        </CustomText>
      </View>
    );
  }

  return (
    <FlashList
      data={items}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      renderItem={({ item }) => (
        <View className="px-5">
          <PropertyListItem
            item={item as Property}
            type="recent"
            onPress={() => handlePress(item as Property)}
          />
        </View>
      )}
      ListHeaderComponent={renderHeader}
      ListFooterComponent={<View className="h-10" />}
      showsVerticalScrollIndicator={false}
      className="flex-1"
    />
  );
};

export default RecentPropertyList;
