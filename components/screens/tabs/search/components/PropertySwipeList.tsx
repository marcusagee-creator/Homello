import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import SwipeView from "./SwipeView";
import useScreenSize from "@/hooks/useScreenSize";
import PropertyCardSkeleton from "./item/PropertyCardSkeleton";
import NoListingCard from "@/components/card/NoListingCard";
import { SearchFilters } from "../SearchScreen";

interface PropertySwipeListProps {
  data: any[];
  onSwipeLeft?: (item: any) => void;
  onSwipeRight?: (item: any) => void;
  onCardPress: (item: any) => void;
  onEndReached?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  isLoading?: boolean;
  filters: SearchFilters;
  onLocationPress?: () => void;
  onResetFilters?: () => void;
}

const PropertySwipeList: React.FC<PropertySwipeListProps> = ({
  data,
  onSwipeLeft,
  onSwipeRight,
  onCardPress,
  onEndReached,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  filters,
  onLocationPress,
  onResetFilters,
}) => {
  const { hp } = useScreenSize();
  const [cardHeight, setCardHeight] = useState<number>(0);

  const onLayoutCard = (event: any) => {
    const { height } = event.nativeEvent.layout;
    setCardHeight(height - hp(4));
  };

  if (isLoading) {
    return (
      <View className="flex-1 px-5 pt-5">
        <PropertyCardSkeleton />
      </View>
    );
  }

  const hasProperties = data.length > 0;

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        className=" flex-1 w-full pt-5 overflow-visible"
        contentContainerClassName="overflow-visible z-20 "
      >
        {hasProperties ? (
          <View style={{ paddingBottom: 20 }} className="px-5 flex-1">
            <SwipeView
              data={data}
              onSwipeLeft={(item: any) => {
                onSwipeLeft?.(item);
                console.log("Swiped left", item.id);
              }}
              onSwipeRight={(item: any) => {
                onSwipeRight?.(item);
                console.log("Swiped right", item.id);
              }}
              onCardPress={onCardPress}
              cardHeight={cardHeight}
              onEndReached={() => {
                if (hasNextPage && !isFetchingNextPage) {
                  onEndReached?.();
                }
              }}
            />
          </View>
        ) : (
          <View className="items-center justify-center pt-10">
            <NoListingCard
              filters={filters}
              onLocationPress={onLocationPress}
              onResetFilters={onResetFilters}
            />
          </View>
        )}
      </ScrollView>
      <View
        onLayout={onLayoutCard}
        className=" invisible py-4 absolute top-0 right-0 h-full flex-1 w-full"
      />
    </>
  );
};

export default PropertySwipeList;
