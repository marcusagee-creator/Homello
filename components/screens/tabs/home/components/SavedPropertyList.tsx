import React from "react";
import { View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { Heart } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import SavedPropertyItem from "./item/SavedPropertyItem";
import SavedPropertyItemSkeleton from "./item/SavedPropertyItemSkeleton";
import { useBookmarks } from "@/hooks/useBookmarks";
import { Property } from "@/types/property";
import { useMemo } from "react";
import { getPropertySubTypeCategory } from "@/config/filterConfig";

interface SavedPropertyListProps {
  filters: {
    type: string | null;
    sort: string;
  };
}

const SavedPropertyList: React.FC<SavedPropertyListProps> = ({ filters }) => {
  const { bookmarkedProperties, isLoading } = useBookmarks();

  const filteredProperties = useMemo(() => {
    let list = [...bookmarkedProperties];

    if (filters.type) {
      const category = getPropertySubTypeCategory(filters.type);
      const subtypes = new Set(category?.values ?? [filters.type]);
      list = list.filter((p) => {
        const value = (
          p.propertySubType ??
          p.propertyType ??
          p.type ??
          ""
        ).replace(/\s+/g, "");
        return subtypes.has(value);
      });
    }

    if (filters.sort !== "relevance") {
      list.sort((a, b) => {
        if (filters.sort === "price_low") return a.price - b.price;
        if (filters.sort === "price_high") return b.price - a.price;
        // For "newest", we don't have createdAt in Property UI type, so we keep it as is
        return 0;
      });
    }

    return list;
  }, [bookmarkedProperties, filters]);

  const handlePress = (item: Property) => {
    router.navigate({
      pathname: `/listing/[id]`,
      params: { id: item.id, isMls: item.isMls ? "true" : "false" },
    });
  };

  const renderHeader = () => (
    <View className="pt-4 px-5">
      <CustomText className="font-bold text-black text-xl mb-4">
        Saved
      </CustomText>
    </View>
  );

  if (isLoading) {
    return (
      <View className="flex-1 px-5 pt-4">
        <View className="pb-5">
          <View className="h-6 w-32 bg-gray-200 rounded-md mb-2" />
        </View>
        <SavedPropertyItemSkeleton />
        <SavedPropertyItemSkeleton />
        <SavedPropertyItemSkeleton />
        <SavedPropertyItemSkeleton />
      </View>
    );
  }

  if (filteredProperties.length === 0) {
    return (
      <View className="flex-1 px-5 pt-4">
        {renderHeader()}
        <View className="flex-1 items-center justify-center py-12">
          <Heart size={80} color="#D1D5DB" strokeWidth={1.5} />
          <CustomText
            className="text-gray-600 font-semibold text-center mt-6"
            size={18}
          >
            No saved properties yet
          </CustomText>
          <CustomText
            className="text-gray-400 text-center mt-2"
            size="sm"
          >
            Save properties you love to view them later
          </CustomText>
        </View>
      </View>
    );
  }

  return (
    <FlashList
      data={filteredProperties}
      keyExtractor={(item: Property, index: number) => `${item.id}-${index}`}
      renderItem={({ item }: { item: Property }) => (
        <View className="px-5">
          <SavedPropertyItem item={item} onPress={() => handlePress(item)} />
        </View>
      )}
      ListHeaderComponent={renderHeader}
      ListFooterComponent={() => <View className="h-10" />}
      showsVerticalScrollIndicator={false}
      className="flex-1"
    />
  );
};

export default SavedPropertyList;
