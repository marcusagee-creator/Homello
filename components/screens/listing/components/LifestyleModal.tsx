import React, { useRef, useEffect } from "react";
import { View, Modal, Pressable, ScrollView,  ActivityIndicator, Image } from "react-native";
import { X,  MapPin } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import GoogleMap, { GoogleMapHandle } from "@/components/GoogleMap";
import { FavoritePlace } from "@/lib/graphql/graphql.schema";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CategoryIcon,
  FavoritePlaceCommuteItem,
  findCommuteForPlace,
  getCategoryBg,
  getCommuteDisplay,
  getFitStyles,
  navigateToProfile,
} from "./lifestyleHelpers";


interface LifestyleModalProps {
  visible: boolean;
  onClose: () => void;
  property: {
    id: string;
    address: string;
    city: string;
    state: string;
    price: number;
    beds: number;
    baths: number;
    latitude: number;
    longitude: number;
    image?: string;
  };
  favoritePlaces: FavoritePlace[];
  commutes: FavoritePlaceCommuteItem[];
  /** null when there is no score to show yet (loading, or nothing measurable). */
  fitScore: number | null;
  isLoading?: boolean;
}

export default function LifestyleModal({
  visible,
  onClose,
  property,
  favoritePlaces,
  commutes,
  fitScore,
  isLoading,
}: LifestyleModalProps) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<GoogleMapHandle>(null);

  const handleEditPress = () => {
    navigateToProfile(onClose);
  };

  const score = fitScore == null ? null : Math.round(fitScore);
  const styles = getFitStyles(score);

  const markers = [
    {
      id: property.id,
      latitude: property.latitude,
      longitude: property.longitude,
      variant: "property" as const,
    },
    ...favoritePlaces.map((place) => ({
      id: place.id || place.name || Math.random().toString(),
      latitude: place.coordinates?.lat || 0,
      longitude: place.coordinates?.lng || 0,
      variant: "lifestyle" as const,
      category: place.category ?? undefined,
      title: place.name ?? undefined,
      name: place.name ?? undefined,
    })).filter(m => m.latitude !== 0),
  ];

  useEffect(() => {
    if (visible && markers.length > 0) {
      // Small delay to ensure the map is ready
      const timer = setTimeout(() => {
        const coords = markers.map(m => ({ latitude: m.latitude, longitude: m.longitude }));
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: {
            top: 120, // Leave space for the floating listing card
            right: 50,
            bottom: 50,
            left: 50,
          },
          animated: true,
        });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [visible, markers.length]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={{ flex: 1, backgroundColor: "white", paddingTop: insets.top }}>
        {/* Header */}
        <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-100">
          <View>
            <CustomText className="text-black font-bold" size={24}>
              See What Matters Most
            </CustomText>
          </View>
          <Pressable onPress={onClose} className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center">
            <X size={24} color="black" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
          <View className="px-5 py-4">
            <CustomText className="text-gray-500" size={15}>
              Add your favorite places and see the distance and drive time from this home.
            </CustomText>
          </View>

          {/* Map Section */}
          <View className="mx-5 rounded-[32px] overflow-hidden h-[400px] bg-gray-100 relative shadow-sm border border-gray-100">
            <GoogleMap
              ref={mapRef}
              initialRegion={{
                latitude: property.latitude,
                longitude: property.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
              markers={markers}
              showLifestyleLines={true}
              showsUserLocation={false}
            />

            {/* Floating Listing Card */}
            <View className="absolute top-4 left-4 right-4 bg-white rounded-2xl p-3 flex-row shadow-lg border border-gray-100">
              <View className="w-24 h-20 rounded-xl bg-gray-200 overflow-hidden">
                {property.image ? (
                  <Image
                    source={typeof property.image === 'string' ? { uri: property.image } : property.image}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="w-full h-full bg-gray-100 items-center justify-center">
                    <MapPin size={24} color="#9CA3AF" />
                  </View>
                )}
              </View>
              <View className="ml-3 flex-1 justify-center">
                <CustomText className="text-black font-bold" size={16} numberOfLines={1}>
                  {property.address}
                </CustomText>
                <CustomText className="text-gray-500" size={12}>
                  {property.city}
                  {property.state ? `, ${property.state}` : ""}
                </CustomText>
                <View className="flex-row items-center mt-1">
                  <CustomText className="text-primary font-bold" size={14}>
                    ${property.price.toLocaleString()}
                  </CustomText>
                  <View className="w-1 h-1 rounded-full bg-gray-300 mx-2" />
                  <CustomText className="text-gray-500" size={12}>
                    {property.beds} bd • {property.baths} ba
                  </CustomText>
                </View>
              </View>
            </View>
          </View>

          <View className="px-5 mt-8">
          <View className="flex-row items-center justify-between mb-6">
            <CustomText className="text-gray-900 font-bold" size={18}>
              Your Favorite Places
            </CustomText>
            <Pressable onPress={handleEditPress}>
              <CustomText className="text-primary font-semibold" size={14}>
                Edit
              </CustomText>
            </Pressable>
          </View>

          <View className="gap-6">
            {favoritePlaces.map((place, index) => {
              const commuteItem = findCommuteForPlace(
                place,
                commutes,
              );
              const commuteDisplay = getCommuteDisplay(
                commuteItem?.commute ?? null,
              );

              return (
                <View
                  key={place.id || index}
                  className="flex-row items-center justify-between"
                >
                  <View className="flex-row items-center flex-1 gap-4">
                    <View
                      className={`w-12 h-12 rounded-full ${getCategoryBg(
                        place.category ?? undefined,
                        place.name ?? undefined
                      )} items-center justify-center shadow-sm`}
                    >
                      <CategoryIcon
                        category={place.category ?? undefined}
                        name={place.name ?? undefined}
                        size={24}
                        color="white"
                      />
                    </View>
                    <View className="flex-1">
                      <CustomText className="text-gray-900 font-bold" size={16}>
                        {place.name}
                      </CustomText>
                      <View className="flex-row items-center gap-3 mt-1">
                        {isLoading ? (
                          <ActivityIndicator size="small" color="#6B7280" />
                        ) : (
                          <>
                            <CustomText
                              className={
                                commuteDisplay.isUnavailable
                                  ? "text-gray-400"
                                  : "text-gray-500"
                              }
                              size={14}
                            >
                              {commuteDisplay.primary}
                            </CustomText>
                            {commuteDisplay.secondary ? (
                              <>
                                <View className="w-1 h-1 rounded-full bg-gray-300" />
                                <CustomText className="text-gray-500" size={14}>
                                  {commuteDisplay.secondary}
                                </CustomText>
                              </>
                            ) : null}
                          </>
                        )}
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

          {/* Fit Score Section */}
          <View className={`mx-5 mt-10 ${styles.bgClass} rounded-[32px] p-8 flex-row items-center border`}>
            <View className={`w-20 h-20 rounded-full bg-white border-4 ${styles.borderColorClass} items-center justify-center mr-6 shadow-sm`}>
              {score == null ? (
                isLoading ? (
                  <ActivityIndicator size="small" color="#9CA3AF" />
                ) : (
                  <CustomText className={`${styles.scoreCircleClass} font-bold`} size={28}>
                    —
                  </CustomText>
                )
              ) : (
                <>
                  <CustomText className={`${styles.scoreCircleClass} font-bold`} size={28}>
                    {score}
                  </CustomText>
                  <CustomText className={`${styles.scoreCircleClass} opacity-60 font-medium -mt-1`} size={12}>
                    /100
                  </CustomText>
                </>
              )}
            </View>
            <View className="flex-1">
              <CustomText className={`${styles.headingColorClass} font-bold`} size={20}>
                Lifestyle Fit Score
              </CustomText>
              <CustomText className={`${styles.subheadingColorClass} mt-2`} size={15}>
                {score == null && isLoading
                  ? "Calculating drive times…"
                  : styles.message}
              </CustomText>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
