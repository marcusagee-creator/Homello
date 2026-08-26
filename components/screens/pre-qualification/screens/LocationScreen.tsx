import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { ChevronRight, MapPin } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import CustomInput from "@/components/input/CustomInput";
import {
  getPlaceSuggestions,
  getPlaceLatLng,
  getZipCodeDetails,
  type PlaceSuggestion,
} from "@/utils/func/google-map";
import useDebounce from "@/hooks/useDebounce";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useEffect } from "react";

const LocationScreen = () => {
  const savedLocation = usePreQualificationStore((s) => s.location);
  const setLocation = usePreQualificationStore((s) => s.setLocation);
  const setLatitude = usePreQualificationStore((s) => s.setLatitude);
  const setLongitude = usePreQualificationStore((s) => s.setLongitude);

  const [query, setQuery] = useState(savedLocation ?? "");
  const [isFocused, setIsFocused] = useState(false);
  const [isResolvingZip, setIsResolvingZip] = useState(false);

  const debouncedQuery = useDebounce(query, 500);

  const {
    data: placeSuggestions = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["location-suggestions", debouncedQuery],
    queryFn: () => getPlaceSuggestions(debouncedQuery),
    enabled: debouncedQuery.length >= 2 && isFocused,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const isZip = useMemo(
    () => /^\d{5,6}$/.test(debouncedQuery.trim()),
    [debouncedQuery],
  );

  const suggestions = useMemo(() => {
    if (isZip) {
      // Add a special suggestion for the zip code
      const zipSuggestion: PlaceSuggestion = {
        description: `Zip code: ${debouncedQuery.trim()}`,
        placeId: `zip-${debouncedQuery.trim()}`,
      };
      return [zipSuggestion, ...placeSuggestions];
    }
    return placeSuggestions;
  }, [isZip, debouncedQuery, placeSuggestions]);

  const handleSelectSuggestion = async (suggestion: PlaceSuggestion) => {
    setIsFocused(false);

    if (suggestion.placeId.startsWith("zip-")) {
      const zip = suggestion.placeId.replace("zip-", "");
      setIsResolvingZip(true);
      try {
        const details = await getZipCodeDetails(zip);
        setQuery(details.address);
        setLocation(details.address);
        setLatitude(details.latitude);
        setLongitude(details.longitude);
      } catch (error) {
        console.log("Error fetching zip code details:", error);
      } finally {
        setIsResolvingZip(false);
      }
      return;
    }

    setQuery(suggestion.description);
    setLocation(suggestion.description);

    try {
      const details = await getPlaceLatLng(suggestion.placeId);
      if (details) {
        setLatitude(details.lat);
        setLongitude(details.lng);
      }
    } catch (error) {
      console.log("Error fetching place details:", error);
    }
  };

  const showSuggestions =
    isFocused && (debouncedQuery.length >= 2 || isLoading || isResolvingZip);

  useEffect(() => {
    const resolveZip = async () => {
      if (isZip && !savedLocation?.includes(debouncedQuery)) {
        setIsResolvingZip(true);
        try {
          const details = await getZipCodeDetails(debouncedQuery.trim());
          setLatitude(details.latitude);
          setLongitude(details.longitude);
        } catch (error) {
          console.log("Error auto-resolving zip code:", error);
        } finally {
          setIsResolvingZip(false);
        }
      }
    };
    resolveZip();
  }, [isZip, debouncedQuery]);

  return (
    <View className=" mt-3">
      <CustomInput
        value={query}
        onFocus={() => setIsFocused(true)}
        onChangeText={(t) => {
          setQuery(t);
          setLocation(t);
        }}
        placeholder="City or Zip code"
        hideIcon
        inputContainerClassName={cn(
          "rounded-[18px]",
          showSuggestions ? "border-primary/40" : "border-border",
        )}
      />

      {showSuggestions && (
        <View className="mt-4 rounded-[18px] border border-border overflow-hidden bg-white">
          {isLoading || isResolvingZip ? (
            <View className="p-8 items-center justify-center">
              <ActivityIndicator color="#0047FF" />
            </View>
          ) : suggestions.length > 0 ? (
            suggestions.map((item, idx) => (
              <Pressable
                key={item.placeId}
                onPress={() => handleSelectSuggestion(item)}
                className={cn(
                  "px-4 py-4 flex-row items-center active:bg-gray-50",
                  idx > 0 ? "border-t border-border" : "",
                )}
              >
                <MapPin size={18} color="#6B7280" />
                <CustomText
                  className="ml-3 flex-1 text-black"
                  size={14}
                  numberOfLines={1}
                >
                  {item.description}
                </CustomText>
                <ChevronRight size={18} color="#9CA3AF" />
              </Pressable>
            ))
          ) : !isError && debouncedQuery.length >= 2 ? (
            <View className="p-8 items-center justify-center">
              <CustomText className="text-gray-400">
                No locations found
              </CustomText>
            </View>
          ) : null}
          {isError && (
            <View className="p-8 items-center justify-center">
              <CustomText className="text-red-400">
                Error fetching locations
              </CustomText>
            </View>
          )}
        </View>
      )}

      {!showSuggestions && query.trim().length === 0 ? (
        <View className="h-[160px]" />
      ) : null}
    </View>
  );
};

export default LocationScreen;
