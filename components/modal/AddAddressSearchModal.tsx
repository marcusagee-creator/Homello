import { useSettingModal } from "@/contexts/model-settings";
import {
  View,
  Pressable,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Modal,
} from "react-native";
import React, { useState, useEffect } from "react";
import CustomText from "../text/CustomText";
import { X, Search, LocateFixed, ChevronRight, MapPin } from "lucide-react-native";
import useInsets from "@/hooks/useInsets";
import LocationIcon from "@/assets/icons/profile/LocationIcon";
import { StatusBar } from "expo-status-bar";
import { getPlaceSuggestions, getPlaceLatLng } from "@/utils/func/google-map";
import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import * as Location from "expo-location";
import { useAuthStore } from "@/store/useAuthStore";
import { userAuthService } from "@/lib/services/userAuthService";
import useDebounce from "@/hooks/useDebounce";

interface PlaceSuggestion {
  id: string;
  title: string;
  subtitle: string;
}

const AddAddressSearchModal = () => {
  const { modals, closeModal } = useSettingModal();

  const isVisible = !!modals?.addAddressSearchModal || false;

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      onRequestClose={() => closeModal("addAddressSearchModal")}
      className="bg-white"
    >
      <AddAddressSearch />
    </Modal>
  );
};

const AddAddressSearch = () => {
  const { modals, closeModal, modalData } = useSettingModal();
  const { top, bottom } = useInsets();
  const { updateUser } = useAuthStore();
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const debouncedSearchText = useDebounce(searchText, 500);

  const [selectedSuggestionId, setSelectedSuggestionId] = useState<
    string | null
  >(null);

  const isVisible = !!modals?.addAddressSearchModal || false;
  const onResult = modalData?.addAddressSearchModal?.onResult;
  const onSuccess = modalData?.addAddressSearchModal?.onSuccess;

  useEffect(() => {
    (async () => {
      try {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (pos) {
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        }
      } catch (e) {
        // Ignore location errors for proximity
      }
    })();
  }, []);

  useEffect(() => {
    const q = debouncedSearchText.trim();
    let cancelled = false;
    if (!q) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }
    (async () => {
      // Use actual implementation from google-map
      try {
        setIsSearching(true);
        console.log("[AddAddressSearch] Fetching suggestions for:", q);
        const res = await getPlaceSuggestions(q);
        console.log("[AddAddressSearch] Suggestions received:", res?.length || 0);
        if (!cancelled && res) {
          setSuggestions(
            res.map((item: any) => {
              const title = item.structured_formatting?.main_text || item.description;
              const subtitle = item.structured_formatting?.secondary_text || "";

              return {
                id: item.placeId || item.id,
                title: title,
                subtitle: subtitle,
              };
            }),
          );
        } else if (!cancelled) {
          setSuggestions([]);
        }
      } catch (e) {
        console.error("[AddAddressSearch] Error fetching suggestions:", e);
        // Fallback mock
        if (!cancelled) {
          setSuggestions([
            {
              id: "1",
              title: `${q}, Nigeria`,
              subtitle: "Nigeria",
            },
          ]);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearchText]);

  const mutation = useMutation({
    mutationFn: async (
      item:
        | PlaceSuggestion
        | {
            address: string;
            latitude?: number;
            longitude?: number;
            city?: string;
            state?: string;
            streetNumber?: string;
            route?: string;
            placeId?: string;
          },
    ) => {
      console.log("[AddAddressSearch] Starting mutation with item:", item);
      const user = useAuthStore.getState().user;
      if (!user?.id) {
        console.error("[AddAddressSearch] No authenticated user found");
        throw new Error("User not authenticated");
      }

      // Check if it's a PlaceSuggestion (has id property)
      if ("address" in item && typeof (item as any).address === "string") {
        const payload = item as {
          address: string;
          latitude?: number;
          longitude?: number;
          city?: string;
          state?: string;
          streetNumber?: string;
          route?: string;
          placeId?: string;
        };
        console.log("[AddAddressSearch] Direct address payload:", payload);
        if (onResult) {
          return payload;
        }
        return await userAuthService.updateUser(user.id, {
          preferredLocations: [
            {
              placeId: payload.placeId,
              address: payload.address,
              city: payload.city,
              state: payload.state,
              streetNumber: payload.streetNumber,
              route: payload.route,
              lat: payload.latitude,
              lng: payload.longitude,
            },
          ],
        });
      }

      // Otherwise assume it's a suggestion.
      const suggestion = item as PlaceSuggestion;
      console.log("[AddAddressSearch] Processing suggestion:", suggestion.id);
      if (suggestion.id) {
        const details = await getPlaceLatLng(suggestion.id);
        console.log("[AddAddressSearch] Place details result:", details);
        const payload: {
          address: string;
          latitude?: number;
          longitude?: number;
          city?: string;
          state?: string;
          streetNumber?: string;
          route?: string;
          placeId?: string;
        } = {
          placeId: suggestion.id,
          address: `${suggestion.title}${suggestion.subtitle ? `, ${suggestion.subtitle}` : ""}`,
        };

        if (details) {
          payload.latitude = details.lat;
          payload.longitude = details.lng;
          payload.city = details.city;
          payload.state = details.state;
          payload.streetNumber = details.streetNumber;
          payload.route = details.routeLong || details.routeShort;
          if (details.address) {
            payload.address = details.address;
          }
        }
        console.log("[AddAddressSearch] Final payload for update:", payload);
        if (onResult) {
          return payload;
        }
        return await userAuthService.updateUser(user.id, {
          preferredLocations: [
            {
              placeId: payload.placeId,
              address: payload.address,
              city: payload.city,
              state: payload.state,
              streetNumber: payload.streetNumber,
              route: payload.route,
              lat: payload.latitude,
              lng: payload.longitude,
            },
          ],
        });
      } else {
        // Fallback for items without ID
        const payload = {
          address: `${suggestion.title}${suggestion.subtitle ? `, ${suggestion.subtitle}` : ""}`,
        };
        console.log("[AddAddressSearch] Suggestion without ID, using fallback payload:", payload);
        if (onResult) {
          return payload;
        }
        return await userAuthService.updateUser(user.id, {
          preferredLocations: [
            {
              address: payload.address,
            },
          ],
        });
      }
    },
    onMutate: (item) => {
      if ("id" in item) {
        setSelectedSuggestionId(item.id);
      }
    },
    onSuccess: (response: any, variables: any) => {
      console.log("[AddAddressSearch] Mutation success. Response:", response);
      const resultData = {
        address: response.address || variables.address,
        city: response.city || variables.city,
        state: response.state || variables.state,
        streetNumber: response.streetNumber || variables.streetNumber,
        route: response.route || variables.route,
        placeId: response.placeId || variables.placeId || variables.id,
        lat: response.lat || response.latitude || variables.latitude,
        lng: response.lng || response.longitude || variables.longitude,
      };

      if (onResult) {
        console.log("[AddAddressSearch] Calling onResult with:", resultData);
        onResult(resultData);
        closeModal("addAddressSearchModal");
        setSelectedSuggestionId(null);
        if (onSuccess) onSuccess(resultData);
        return;
      }

      // Variables might be PlaceSuggestion or payload
      // If success, response.data has the updated user which includes address
      if (response.success && response.data) {
        console.log("[AddAddressSearch] Profile updated successfully in backend");
        updateUser(response.data);
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Address updated successfully",
        });
        closeModal("addAddressSearchModal");
        if (onSuccess) onSuccess(resultData);
      } else {
        console.warn("[AddAddressSearch] Mutation response reported failure:", response.message);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: response.message || "Failed to update address",
        });
      }
      // Clear loading state on completion
      setSelectedSuggestionId(null);
    },
    onError: (err: any) => {
      setSelectedSuggestionId(null);
      console.error("[AddAddressSearch] Mutation error:", err);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: err.message || "Could not save location",
      });
    },
  });

  const handleUseCurrentLocation = async () => {
    try {
      setIsGettingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Toast.show({
          type: "error",
          text1: "Permission denied",
          text2: "Location permission is required",
        });
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const places = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (places && places.length > 0) {
        const place = places[0];
        const address =
          `${place.street || ""} ${place.city || ""} ${place.region || ""}, ${place.country || ""}`.trim();

        setSearchText(address);
      }
    } catch (error) {
      console.log(error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to get current location",
      });
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleSelectAddress = (item: PlaceSuggestion) => {
    mutation.mutate(item);
  };

  if (!isVisible) return null;
  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" backgroundColor="#ffffff" />
      <View
        style={{ paddingTop: top + 10, paddingBottom: bottom + 20 }}
        className="flex-1 px-5"
      >
        {/* Close Button */}
        <View className="flex-row justify-end mb-4">
          <Pressable onPress={() => closeModal("addAddressSearchModal")}>
            <X size={24} color="#6B7280" />
          </Pressable>
        </View>

        <CustomText className="text-gray-500 font-bold mb-2" size="sm">
          Current Address
        </CustomText>

        {/* Search Input */}
        <View className="flex-row items-center border border-gray-200 rounded-lg px-4 py-3 mb-6 bg-white shadow-sm">
          <Search size={20} color="#9CA3AF" className="mr-3" />
          <TextInput
            className="flex-1 text-black font-medium h-full"
            placeholder="Enter address..."
            placeholderTextColor="#9CA3AF"
            value={searchText}
            onChangeText={setSearchText}
            autoFocus
          />
        </View>

        {/* Use Current Location */}
        <Pressable
          onPress={handleUseCurrentLocation}
          className="flex-row items-center mb-6 gap-2 py-2"
          disabled={isGettingLocation}
        >
          {isGettingLocation ? (
            <ActivityIndicator size="small" color="#0039FF" className="mr-3" />
          ) : (
            <LocateFixed size={24} color="#0039FF" className="mr-3" />
          )}
          <CustomText className="text-primary font-bold" size="md">
            {isGettingLocation
              ? "Getting current location..."
              : "Use your current location"}
          </CustomText>
        </Pressable>

        <View className="h-[1px] bg-gray-100 w-full mb-4" />

        {/* Suggestions List */}
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          {isSearching ? (
            <View className="py-10 items-center justify-center">
              <ActivityIndicator size="large" color="#084A10" />
              <CustomText className="text-gray-500 mt-4" size="sm">
                Searching for addresses...
              </CustomText>
            </View>
          ) : suggestions.length > 0 ? (
            suggestions.map((item, index) => {
              const isLoading = selectedSuggestionId === item.id;
              return (
                <Pressable
                  key={index}
                  onPress={() => handleSelectAddress(item)}
                  className="flex-row items-start py-4 border-b border-gray-100"
                  disabled={isLoading}
                >
                  <View className="mt-1 mr-3">
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#0039FF" />
                    ) : (
                      <LocationIcon size={24} color="#0039FF" />
                    )}
                  </View>
                  <View className="flex-1">
                    <CustomText className="font-bold text-black mb-1" size="md">
                      {item.title}
                    </CustomText>
                    <CustomText className="text-gray-500" size="sm">
                      {item.subtitle || item.title}
                    </CustomText>
                  </View>
                  <View className="mt-2 ml-2">
                    <ChevronRight size={20} color="#9CA3AF" />
                  </View>
                </Pressable>
              );
            })
          ) : (
            searchText.trim().length > 0 && (
              <View className="items-center justify-center pt-10 px-5">
                <MapPin size={100} color="#042208" />
                <CustomText
                  className="text-[#042208] font-bold text-center mt-6"
                  size={20}
                >
                  No address found
                </CustomText>
                <CustomText
                  className="text-gray-500 text-center mt-2"
                  size="sm"
                >
                  We couldn't find any addresses matching "{searchText}". Please
                  check the spelling or try a different location.
                </CustomText>
              </View>
            )
          )}
        </ScrollView>
      </View>
    </View>
  );
};

export default AddAddressSearchModal;
