import React from "react";
import { View, ActivityIndicator } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { BottomSheetFlashList } from "@gorhom/bottom-sheet";
import CustomText from "@/components/text/CustomText";
import { Property } from "@/types/property";
import PropertyListItem from "./item/PropertyListItem";
import PropertyListItemSkeleton from "../../home/components/item/PropertyListItemSkeleton";
import NoListingCard from "@/components/card/NoListingCard";
import { SearchFilters } from "../SearchScreen";

interface PropertyListProps {
  data: Property[];
  totalCount?: number | null;
  isCountLoading?: boolean;
  onPress?: (item: Property) => void;
  onEndReached?: () => void;
  isFetchingNextPage?: boolean;
  isLoading?: boolean;
  filters: SearchFilters;
  onLocationPress?: () => void;
  onResetFilters?: () => void;
  /** Use BottomSheet-aware list so sheet drag and list scroll cooperate. */
  inBottomSheet?: boolean;
  /** Extra bottom padding so the last cards clear the tab bar. */
  bottomInset?: number;
}

const PropertyList: React.FC<PropertyListProps> = ({
  data,
  totalCount = null,
  isCountLoading = false,
  onPress,
  onEndReached,
  isFetchingNextPage,
  isLoading,
  filters,
  onLocationPress,
  onResetFilters,
  inBottomSheet = false,
  bottomInset = 40,
}) => {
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

  const hasProperties = data.length > 0;
  const shownCount = data.length;
  const List = inBottomSheet ? BottomSheetFlashList : FlashList;

  const listHeader = (
    <View className="pt-1 pb-5 px-5">
      {hasProperties ? (
        isCountLoading || totalCount == null ? (
          <View className="flex-row items-center gap-2 h-[22px]">
            <ActivityIndicator size="small" color="#0047FF" />
            <CustomText className="font-bold text-black" size={18}>
              {`${shownCount.toLocaleString()} of … houses found`}
            </CustomText>
          </View>
        ) : (
          <CustomText className="font-bold text-black" size={18}>
            {`${shownCount.toLocaleString()} of ${totalCount.toLocaleString()} houses found`}
          </CustomText>
        )
      ) : null}
    </View>
  );

  return (
    <View className="flex-1">
      <List
        data={data}
        extraData={data}
        keyExtractor={(item: Property, index: number) => `${item.id}-${index}`}
        renderItem={({ item }: { item: Property }) => (
          <PropertyListItem item={item} onPress={() => onPress?.(item)} />
        )}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          !hasProperties ? (
            <View className="items-center justify-center pt-10">
              <NoListingCard
                filters={filters}
                onLocationPress={onLocationPress}
                onResetFilters={onResetFilters}
              />
            </View>
          ) : null
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="py-5">
              <ActivityIndicator color="#0047FF" />
            </View>
          ) : (
            <View style={{ height: bottomInset }} />
          )
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16, paddingHorizontal: 16 }}
        estimatedItemSize={280}
      />
    </View>
  );
};

export default PropertyList;
