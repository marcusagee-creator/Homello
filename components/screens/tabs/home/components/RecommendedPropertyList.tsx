import React from "react";
import { View, ActivityIndicator } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import PropertyListItem from "./item/PropertyListItem";
import PropertyListItemSkeleton from "./item/PropertyListItemSkeleton";
import { propertyService } from "@/lib/services/propertyService";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Property } from "@/types/property";
import { getPropertySubTypeCategory } from "@/config/filterConfig";

interface RecommendedPropertyListProps {
  filters: {
    type: string | null;
    sort: string;
  };
  preferenceFilters?: {
    city?: string;
    state?: string;
    minPrice?: number;
    maxPrice?: number;
  };
}

const RecommendedPropertyList: React.FC<RecommendedPropertyListProps> = ({
  filters,
  preferenceFilters,
}) => {
  const category = filters.type
    ? getPropertySubTypeCategory(filters.type)
    : undefined;

  const listFilters = {
    isActive: true,
    limit: 10,
    sortBy: filters.sort as any,
    propertySubType: category ? [...category.values] : undefined,
    ...(preferenceFilters?.city ? { city: preferenceFilters.city } : {}),
    ...(preferenceFilters?.state ? { state: preferenceFilters.state } : {}),
    ...(preferenceFilters?.minPrice != null
      ? { minPrice: preferenceFilters.minPrice }
      : {}),
    ...(preferenceFilters?.maxPrice != null
      ? { maxPrice: preferenceFilters.maxPrice }
      : {}),
  };

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: ["recommendedPropertiesList", listFilters],
      queryFn: ({ pageParam = 1 }) =>
        propertyService.list({
          ...listFilters,
          page: pageParam,
        } as any),
      getNextPageParam: (lastPage) => {
        const { page, totalPages } = lastPage.pageInfo;
        return page != null && totalPages != null && page < totalPages
          ? page + 1
          : undefined;
      },
      initialPageParam: 1,
    });

  const properties = data?.pages.flatMap((page) => page.items) ?? [];

  const handlePress = (item: Property) => {
    router.navigate({
      pathname: `/listing/[id]`,
      params: { id: item.id, isMls: item.isMls ? "true" : "false" },
    });
  };

  const renderHeader = () => (
    <View className="pb-5 px-5 pt-4">
      <CustomText className=" font-bold text-black" size={18}>
        Recommended Properties
      </CustomText>
    </View>
  );

  const renderFooter = () => {
    if (!isFetchingNextPage) return <View className="h-10" />;
    return (
      <View className="py-5">
        <ActivityIndicator color="#000" />
      </View>
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 px-5 pt-4">
        <View className="pb-5">
          <View className="h-6 w-48 bg-gray-200 rounded-md mb-2" />
        </View>
        <PropertyListItemSkeleton />
        <PropertyListItemSkeleton />
        <PropertyListItemSkeleton />
      </View>
    );
  }

  return (
    <FlashList
      data={properties}
      keyExtractor={(item: Property, index: number) => `${item.id}-${index}`}
      renderItem={({ item }: { item: Property }) => (
        <View className="px-5">
          <PropertyListItem
            item={item}
            onPress={() => handlePress(item)}
            type="recommended"
          />
        </View>
      )}
      ListHeaderComponent={renderHeader}
      ListFooterComponent={renderFooter}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      }}
      onEndReachedThreshold={0.5}
      showsVerticalScrollIndicator={false}
      className="flex-1"
    />
  );
};

export default RecommendedPropertyList;
