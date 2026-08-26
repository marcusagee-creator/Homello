import React from "react";
import { View, Pressable, Platform, Linking } from "react-native";
import { ArrowRight } from "lucide-react-native";
import GoogleMap from "@/components/GoogleMap";
import CustomText from "@/components/text/CustomText";
import { FavoritePlace } from "@/lib/graphql/graphql.schema";

type Props = {
  listingId: string;
  address: string;
  city?: string;
  latitude: number;
  longitude: number;
  favoritePlaces?: FavoritePlace[];
};

export default function ListingMapSection({
  listingId,
  address,
  city,
  latitude,
  longitude,
  favoritePlaces = [],
}: Props) {
  const onSeeOnMapPress = async () => {
    const label = [address, city].filter(Boolean).join(", ");
    const url =
      Platform.OS === "ios"
        ? `http://maps.apple.com/?ll=${latitude},${longitude}&q=${encodeURIComponent(
            label,
          )}`
        : Platform.OS === "android"
          ? `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(
              label,
            )})`
          : `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    try {
      await Linking.openURL(url);
    } catch {}
  };

  return (
    <View className="px-5 pt-4">
      <View className="mt-4 rounded-[32px] overflow-hidden h-60 bg-gray-100 relative shadow-sm border border-gray-100">
        <GoogleMap
          initialRegion={{
            latitude,
            longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
          showsUserLocation={false}
          markers={(() => {
            const markers: any[] = [
              {
                id: listingId,
                latitude,
                longitude,
                variant: "pin" as const,
              },
            ];

            favoritePlaces.forEach((place) => {
              if (place?.coordinates?.lat && place?.coordinates?.lng) {
                markers.push({
                  id: place.id || place.name,
                  latitude: place.coordinates.lat,
                  longitude: place.coordinates.lng,
                  variant: "pointer" as const,
                  title: place.name,
                });
              }
            });

            console.log("Markers in ListingMapSection:", markers);
            return markers;
          })()}
        />

        <View className="absolute bottom-3 left-3 right-3">
          <Pressable
            accessibilityRole="button"
            onPress={onSeeOnMapPress}
            className=" py-4 rounded-full bg-white px-5 flex-row items-center border border-black/5 shadow-[0_10px_28px_rgba(0,0,0,0.18)]"
          >
            <CustomText
              numberOfLines={1}
              ellipsizeMode="tail"
              className="flex-1 text-black font-semibold tracking-tight"
              size={14}
            >
              {address}
            </CustomText>

            <View className="ml-4 gap-1 flex-row items-center">
              <CustomText
                className="text-primary font-semibold tracking-tight"
                size={14}
              >
                See On Map
              </CustomText>
              <ArrowRight size={20} color="#1F4FFF" />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

