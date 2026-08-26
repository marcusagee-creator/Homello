import React from "react";
import {
  View,
  Pressable,
  TextInput,
  ActivityIndicator,
  Platform,
  Keyboard,
} from "react-native";
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withTiming
} from "react-native-reanimated";
import CustomText from "@/components/text/CustomText";
import { ChevronRight, X } from "lucide-react-native";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import {
  getPlaceSuggestions,
  getPlaceLatLng,
  type PlaceSuggestion,
  type PlaceKind,
} from "@/utils/func/google-map";
import useDebounce from "@/hooks/useDebounce";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/utils/cn";

export type ViewMode = "swipe" | "list" | "map";

export interface LocationData {
  address: string;
  lat: number;
  lng: number;
  /** Street variants from Place Details (route shortText + longText) */
  streetAddress?: string[];
  city?: string;
  state?: string;
  postalCode?: string;
  placeKind?: PlaceKind;
  types?: string[];
  viewport?: {
    neLat: number;
    neLng: number;
    swLat: number;
    swLng: number;
  };
}

interface SearchLocationInputProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isFocused: boolean;
  setIsFocused: (b: boolean) => void;
  onLocationSelect?: (data: LocationData) => void;
  onClear?: () => void;
  inputClassName?: string
}

const SearchLocationInput: React.FC<SearchLocationInputProps> = ({
  searchQuery,
  setSearchQuery,
  isFocused,
  setIsFocused,
  onLocationSelect,

  onClear,
  inputClassName = "",
}) => {
  const debouncedQuery = useDebounce(searchQuery, 500);

  // Shared values for suggestions animation
  const suggestionsOpacity = useSharedValue(0);
  const suggestionsTranslateY = useSharedValue(-20);

  const {
    data: suggestions = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["location-suggestions", debouncedQuery],
    queryFn: () => getPlaceSuggestions(debouncedQuery),
    enabled: debouncedQuery.length >= 2 && isFocused,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const showSuggestions =
    isFocused && (debouncedQuery.length >= 2 || isLoading);

  // Update animations when showSuggestions changes
  React.useEffect(() => {
    if (showSuggestions) {
      suggestionsOpacity.value = withTiming(1, { duration: 200 });
      suggestionsTranslateY.value = withTiming(0, { duration: 200 });
    } else {
      suggestionsOpacity.value = withTiming(0, { duration: 200 });
      suggestionsTranslateY.value = withTiming(-20, { duration: 200 });
    }
  }, [showSuggestions]);

  // Animated style for suggestions
  const suggestionsAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: suggestionsOpacity.value,
      transform: [{ translateY: suggestionsTranslateY.value }],
    };
  });

  const handleSubmitSearch = () => {
    // Just dismiss keyboard when user presses search/return, don't search raw text
    setIsFocused(false);
    Keyboard.dismiss();
  };

  const handleSelectSuggestion = async (suggestion: PlaceSuggestion) => {
    setIsFocused(false);
    Keyboard.dismiss();

    try {
      const details = await getPlaceLatLng(suggestion.placeId);
      if (!details) {
        console.warn("[SearchLocation] No place details for", suggestion.placeId);
        return;
      }

      // Parent owns store + viewport + the single map API call.
      onLocationSelect?.({
        address: details.address || suggestion.description,
        lat: details.lat,
        lng: details.lng,
        streetAddress: details.streetAddress,
        city: details.city,
        state: details.state,
        postalCode: details.postalCode,
        placeKind: details.placeKind,
        types: details.types,
        viewport: details.viewport,
      });
    } catch (error) {
      console.log("Error fetching place details:", error);
    }
  };

  const handleTextChange = (text: string) => {
    setSearchQuery(text);
  };

  const showSearchButton = isFocused && searchQuery.trim().length > 0;

  return (
    <View className="relative w-full" style={{ zIndex: 1000 }}>
      <View className={cn("flex-row items-center bg-white border border-black/10 px-4 h-14 rounded-full w-full", inputClassName)}>
        <TextInput
          className="flex-1 text-black px-2"
          value={searchQuery}
          onFocus={() => {
            setIsFocused(true);
          }}
          placeholder="Search location"
          placeholderTextColor="#9CA3AF"
          style={{
            fontSize: 16,
            textAlignVertical: "center",
            includeFontPadding: false,
          }}
          onChangeText={handleTextChange}
          onSubmitEditing={handleSubmitSearch}
          returnKeyType="search"
        />

        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => {
              setSearchQuery("");
              onClear?.();
            }}
            className="p-2 mr-1"
          >
            <X size={18} color="#9CA3AF" />
          </Pressable>
        )}

      </View>

      <Animated.View
        style={[
          {
            zIndex: 9999,
            ...Platform.select({
              ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
              },
              android: {
                elevation: 20,
              },
            }),
          },
          suggestionsAnimatedStyle,
        ]}
        className="mt-2 w-full border border-black/10 absolute top-full left-0 bg-white rounded-xl shadow-lg overflow-hidden min-h-[100px]"
        pointerEvents={showSuggestions ? "auto" : "none"}
      >
          {/* Header with Suggestions label and Close button */}
          <View className="flex-row justify-between items-center py-2 px-4 border-b border-gray-100">
            <CustomText size={14} className="text-gray-700 text-base font-semibold">
              Suggestions
            </CustomText>
            <Pressable
              onPress={() => {
                setIsFocused(false);
                Keyboard.dismiss();
              }}
            >
              <CustomText size={14} className="text-[#0047FF]  font-semibold">
                Close
              </CustomText>
            </Pressable>
          </View>
          {isLoading ? (
            <View className="p-8 items-center justify-center">
              <ActivityIndicator color="#0047FF" />
            </View>
          ) : suggestions.length > 0 ? (
            suggestions.map((item) => (
              <Pressable
                key={item.placeId}
                className="flex-row items-center justify-between p-4 border-b border-gray-100 last:border-0 active:bg-gray-50"
                onPress={() => handleSelectSuggestion(item)}
              >
                <View className="flex-row items-center gap-3 flex-1">
                  <MapPinIcon size={20} color="#6B7280" />
                  <CustomText
                    className="text-gray-700 text-base flex-1"
                    numberOfLines={1}
                  >
                    {item.description}
                  </CustomText>
                </View>
                <ChevronRight size={20} color="#9CA3AF" />
              </Pressable>
            ))
          ) : (
            !isError && (
              <View className="p-8 items-center justify-center">
                <CustomText className="text-gray-400">
                  No locations found
                </CustomText>
              </View>
            )
          )}
          {isError && (
            <View className="p-8 items-center justify-center">
              <CustomText className="text-red-400">
                Error fetching locations
              </CustomText>
            </View>
          )}
      </Animated.View>
    </View>
  );
};

export default SearchLocationInput;
