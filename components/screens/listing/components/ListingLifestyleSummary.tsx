import React from "react";
import { View, ActivityIndicator, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { FavoritePlace } from "@/lib/graphql/graphql.schema";
import {
  CategoryIcon,
  FavoritePlaceCommuteItem,
  findCommuteForPlace,
  getCategoryBg,
  getCommuteDisplay,
  getFitStyles,
  navigateToProfile,
} from "./lifestyleHelpers";

interface Props {
  propertyLocation: { lat: number; lng: number };
  favoritePlaces: FavoritePlace[];
  commutes?: FavoritePlaceCommuteItem[];
  /** null when there is no score to show yet (loading, or nothing measurable). */
  fitScore: number | null;
  isLoading?: boolean;
  onPressSummary?: () => void;
}

export default function ListingLifestyleSummary({
  propertyLocation,
  favoritePlaces,
  commutes,
  fitScore,
  isLoading,
  onPressSummary,
}: Props) {
  const hasFavoritePlaces = favoritePlaces.length > 0;

  const handleEditPress = () => {
    navigateToProfile();
  };

  const score = fitScore == null ? null : Math.round(fitScore);
  const styles = getFitStyles(score);

  return (
    <View className="px-5 pt-8">
      <View className="mb-4">
        <CustomText className="text-black font-bold" size={20}>
          See What Matters Most
        </CustomText>
        <CustomText className="text-gray-500 mt-1" size={13}>
          Add your favorite places and see the distance{"\n"}and drive time from this home.
        </CustomText>
      </View>

      {hasFavoritePlaces ? (
        <View className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
          <Pressable 
            onPress={onPressSummary}
            className="p-6"
          >
            <View className="flex-row items-center justify-between mb-6">
              <CustomText className="text-gray-900 font-bold" size={16}>
                Your Favorite Places
              </CustomText>
              <Pressable onPress={handleEditPress}>
                <CustomText className="text-primary font-semibold" size={14}>
                  Edit
                </CustomText>
              </Pressable>
            </View>

            {isLoading ? (
              <ActivityIndicator color="#1F4FFF" />
            ) : (
              <View className="gap-5">
                {favoritePlaces.map((place, index) => {
                  const commuteItem = findCommuteForPlace(place, commutes);
                  const commuteDisplay = getCommuteDisplay(
                    commuteItem?.commute ?? null,
                  );

                  return (
                  <View
                    key={place.id || place.name || index}
                    className="flex-row items-center justify-between"
                  >
                    <View className="flex-row items-center flex-1 gap-4">
                      <View className={`w-10 h-10 rounded-full ${getCategoryBg(place.category ?? undefined, place.name ?? undefined)} items-center justify-center shadow-sm`}>
                        <CategoryIcon
                          category={place.category ?? undefined}
                          name={place.name ?? undefined}
                          size={20}
                          color="white"
                        />
                      </View>
                      <View className="flex-1">
                        <CustomText className="text-gray-900 font-bold" size={15}>
                          {place.name}
                        </CustomText>
                        <View className="flex-row items-center gap-3 mt-0.5">
                          <CustomText
                            className={
                              commuteDisplay.isUnavailable
                                ? "text-gray-400"
                                : "text-gray-500"
                            }
                            size={13}
                          >
                            {commuteDisplay.primary}
                          </CustomText>
                          {commuteDisplay.secondary ? (
                            <>
                              <View className="w-1 h-1 rounded-full bg-gray-300" />
                              <CustomText
                                className="text-gray-500"
                                size={13}
                              >
                                {commuteDisplay.secondary}
                              </CustomText>
                            </>
                          ) : null}
                        </View>
                      </View>
                    </View>
                  </View>
                  );
                })}
              </View>
            )}
          </Pressable>

          <Pressable 
            onPress={onPressSummary}
            className={`${styles.bgClass} p-6 flex-row items-center border-t border-gray-100`}
          >
            <View className={`w-16 h-16 rounded-full bg-white border-4 ${styles.borderColorClass} items-center justify-center mr-4 shadow-sm`}>
              {score == null ? (
                isLoading ? (
                  <ActivityIndicator size="small" color="#9CA3AF" />
                ) : (
                  <CustomText className={`${styles.scoreCircleClass} font-bold`} size={24}>
                    —
                  </CustomText>
                )
              ) : (
                <>
                  <CustomText className={`${styles.scoreCircleClass} font-bold`} size={24}>
                    {score}
                  </CustomText>
                  <CustomText className={`${styles.scoreCircleClass} opacity-60 font-medium -mt-1`} size={10}>
                    /100
                  </CustomText>
                </>
              )}
            </View>
            <View className="flex-1">
              <CustomText className={`${styles.headingColorClass} font-bold`} size={18}>
                Lifestyle Fit Score
              </CustomText>
              <CustomText className={`${styles.subheadingColorClass} mt-1`} size={14}>
                {score == null && isLoading
                  ? "Calculating drive times…"
                  : styles.message}
              </CustomText>
            </View>
          </Pressable>
        </View>
      ) : (
        <Pressable 
          onPress={handleEditPress}
          className="bg-white rounded-[32px] p-10 border border-dashed border-gray-300 items-center justify-center shadow-sm"
        >
          <View className="w-12 h-12 rounded-full bg-gray-50 items-center justify-center mb-3">
            <CategoryIcon size={24} color="#6B7280" />
          </View>
          <CustomText className="text-gray-900 font-semibold text-center" size={16}>
            No favorite places added yet
          </CustomText>
          <CustomText className="text-gray-500 text-center mt-1" size={14}>
            Add places to see commute times and fit score
          </CustomText>
        </Pressable>
      )}
    </View>
  );
}
