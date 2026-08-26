import { useEffect, useState } from "react";
import {
  View,
  Pressable,
  TextInput,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { router, useSegments } from "expo-router";
import BackIcon from "@/assets/icons/BackIcon";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { updateUserMutation } from "@/lib/graphql/onboardingMutations";
import { useAuthStore } from "@/store/useAuthStore";
import { getOnboardingPrev, getOnboardingNext } from "@/utils/onboarding";
import { getPrimaryRole } from "@/utils/permissions/auth-abac";
import Toast from "react-native-toast-message";
import { APP_AUTH_DEFAULT_PATH } from "@/utils/config";
import CrosshairIcon from "@/assets/icons/CrosshairIcon";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import { ChevronRight } from "lucide-react-native";
import { Role } from "@/lib/graphql/graphql.schema";
import { useSettingModal } from "@/contexts/model-settings";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import * as Location from "expo-location";
import { useAddressAutocomplete } from "@/hooks/useAddressAutocomplete";
import { getPlaceLatLng, getCoordinatesFromAddress } from "@/utils/func/google-map";
import { StatusBar } from "expo-status-bar";
import GoogleMap from "@/components/GoogleMap";

const LocationScreen = () => {
  const { top, bottom } = useInsets();
  const { hp, wp } = useScreenSize();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);
  const role = getPrimaryRole(user?.roles) as Role;
  const { openModal } = useSettingModal();
  const skipScreen = useOnboardingStore((s) => s.skipScreen);
  const locationPermission = useOnboardingStore((s) => s.locationPermission);

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );

  const {
    query,
    setQuery,
    handleQueryChange,
    isFocused,
    setIsFocused,
    suggestions,
    resolving,
    setResolving,
    selectedAddress,
    setSelectedAddress,
  } = useAddressAutocomplete({
    types: "(cities)",
  });

  const next = getOnboardingNext(role, currentPath);

  const mutation = useMutation({
    mutationFn: async (payload: {
      address: string;
      city?: string;
      state?: string;
      streetNumber?: string;
      route?: string;
      placeId?: string;
      lat?: number;
      lng?: number;
    }) => {
      const result: any = await client.mutate({
        mutation: updateUserMutation,
        variables: {
          userId: user?.id,
          input: {
            isOnBoardingComplete: next ? false : true,
            preferredLocations: [
              {
                placeId: payload.placeId,
                address: payload.address,
                city: payload.city,
                state: payload.state,
                streetNumber: payload.streetNumber,
                route: payload.route,
                lat: payload.lat || 0,
                lng: payload.lng || 0,
              },
            ],
          },
        },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },

    onMutate: () => {
      Keyboard.dismiss();
    },
    onSuccess: (data: any) => {
      if (next == null)
        openModal("profileSetupSuccessModal", {
          onProceed: () => {
            router.replace(APP_AUTH_DEFAULT_PATH);
            if (data?.updateUser) {
              updateUserStore({
                isOnBoardingComplete: next ? false : true,
                preferences: data.updateUser.preferences,
              });
            }
          },
        });
    },
    onError: (err: any) => {
      console.log(err);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: err.message || "Could not save location",
      });
    },
  });

  const handleAddressSelect = async (s: {
    placeId: string;
    description: string;
  }) => {
    setResolving(s.placeId);
    const details = await getPlaceLatLng(s.placeId);
    const lat = details?.lat ?? coords?.lat ?? 0;
    const lng = details?.lng ?? coords?.lng ?? 0;

    setCoords({ lat, lng });
    setQuery(s.description);
    setSelectedAddress(s.description);
    setIsFocused(false);

    try {
      await mutation.mutateAsync({
        placeId: s.placeId,
        address: details?.address || s.description,
        city: details?.city,
        state: details?.state,
        streetNumber: details?.streetNumber,
        route: details?.routeLong || details?.routeShort,
        lat,
        lng,
      });
    } catch (e) {
      console.log("Failed to update location:", e);
    } finally {
      setResolving(null);
    }
  };

  const handleManualSubmit = async () => {
    if (!query.trim()) return;

    setResolving("manual");
    try {
      const details = await getCoordinatesFromAddress(query);
      const lat = details?.lat ?? 0;
      const lng = details?.lng ?? 0;

      setCoords({ lat, lng });
      setSelectedAddress(query);
      setIsFocused(false);

      await mutation.mutateAsync({
        address: query,
        lat,
        lng,
      });
    } catch (e) {
      console.log("Failed to update manual location:", e);
    } finally {
      setResolving(null);
    }
  };

  useEffect(() => {
    // If user types something else after selection, we clear coords
    // but we check if the query actually changed to avoid clearing on initial load
    if (selectedAddress && query !== selectedAddress && isFocused) {
      setCoords(null);
    }
  }, [query, selectedAddress, isFocused]);

  useEffect(() => {
    (async () => {
      try {
        const existing = await Location.getForegroundPermissionsAsync();
        if (existing.status !== "granted" && locationPermission !== "skipped") {
          openModal("locationPermissionModal", {
            onResult: (payload: {
              address: string;
              city?: string;
              state?: string;
              streetNumber?: string;
              route?: string;
              coords: { lat: number; lng: number };
            }) => {
              setCoords(payload.coords);
              setQuery(payload.address);
              setSelectedAddress(payload.address);
              setIsFocused(false);
            },
            onSkip: () => {},
          });
        }
      } catch {
        // silently ignore; modal can still be opened manually
      }
    })();
  }, [locationPermission, openModal]);

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View
        style={{ height: hp(70), width: wp(100) }}
        className=" rounded-none absolute bottom-0 w-full"
      >
        <GoogleMap
          style={{
            left: 0,
            right: 0,
            bottom: 0,
            width: wp(100),
            height: hp(60),
            borderRadius: 0,
          }}
          region={
            coords
              ? {
                  latitude: coords.lat,
                  longitude: coords.lng,
                  latitudeDelta: 0.703,
                  longitudeDelta: 0.703,
                }
              : undefined
          }
          initialRegion={{
            latitude: 37.78825,
            longitude: -122.4324,
            latitudeDelta: 0.703,
            longitudeDelta: 0.703,
          }}
          markers={
            coords
              ? [
                  {
                    id: "selected-location",
                    latitude: coords.lat,
                    longitude: coords.lng,
                    variant: "pin",
                  },
                ]
              : []
          }
          showsUserLocation={true}
        />
      </View>

      <View
        className="flex-1"
        style={{
          paddingTop: top + 10,
          paddingBottom: bottom + hp(2),
        }}
      >
        <View className="px-5">
          <View className="flex-row items-center mb-8">
            <Pressable
              onPress={() => {
                if (role) {
                  const prev = getOnboardingPrev(role, currentPath);
                  if (prev) {
                    router.replace(prev as any);
                    return;
                  }
                }
                router.back();
              }}
              className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
            >
              <BackIcon />
            </Pressable>
            <CustomText size={14} className="ml-3 tracking-tight">
              Step 6 of 6
            </CustomText>
          </View>

          <CustomText
            size={26}
            className="font-semibold w-[70%] tracking-tight"
          >
            Where would you like to live?
          </CustomText>

          <View className="mt-8 border border-black/10 rounded-[20px] h-[56px] bg-white flex-row items-center px-4">
            <TextInput
              placeholder="Select a location i.e New York"
              value={query}
              onChangeText={handleQueryChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                // Delay hiding suggestions to allow for press
                setTimeout(() => setIsFocused(false), 200);
              }}
              className="ml-2 flex-1"
              style={{ fontSize: 14 }}
              autoCapitalize="words"
              placeholderTextColor="#6B7280"
            />
            <Pressable
              className="w-10 h-10 rounded-full bg-[#0047FF] items-center justify-center"
              onPress={() =>
                openModal("locationPermissionModal", {
                  onResult: (payload: {
                    address: string;
                    city?: string;
                    state?: string;
                    streetNumber?: string;
                    route?: string;
                    coords: { lat: number; lng: number };
                  }) => {
                    setCoords(payload.coords);
                    setQuery(payload.address);
                    setSelectedAddress(payload.address);
                    setIsFocused(false);
                  },
                  onSkip: () => {},
                })
              }
            >
              <CrosshairIcon size={18} color="#FFFFFF" />
            </Pressable>
          </View>

          {isFocused && query.trim().length > 0 && (
            <View className="mt-3 rounded-[20px] border border-black/10 p-2 bg-white overflow-hidden">
              {suggestions.map((s, idx) => {
                const isSelected = selectedAddress === s.description;
                return (
                  <Pressable
                    key={s.placeId || s.description}
                    onPress={() => handleAddressSelect(s)}
                    className={`px-4 py-3 flex-row items-center ${idx > 0 ? "border-t border-[#E4E9F2]" : ""}`}
                  >
                    <MapPinIcon
                      size={20}
                      color={isSelected ? "#0047FF" : "#000000"}
                    />

                    <CustomText
                      size={14}
                      className={`ml-2 tracking-tight ${isSelected ? "text-primary" : " text-black"}`}
                    >
                      {s.description}
                    </CustomText>
                    {resolving === s.placeId ? (
                      <ActivityIndicator
                        size="small"
                        color="#000000"
                        style={{ marginLeft: "auto" }}
                      />
                    ) : (
                      <ChevronRight
                        size={20}
                        color="#000000"
                        style={{ marginLeft: "auto" }}
                      />
                    )}
                  </Pressable>
                );
              })}

              <Pressable
                onPress={handleManualSubmit}
                className="px-4 py-4 flex-row items-center border-t border-[#E4E9F2]"
              >
                <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center mr-2">
                  <MapPinIcon size={18} color="#0047FF" />
                </View>
                <View className="flex-1">
                  <CustomText size={14} className="font-semibold text-primary">
                    Use "{query}"
                  </CustomText>
                  <CustomText size={12} className="text-gray-500">
                    Enter location manually
                  </CustomText>
                </View>
                {resolving === "manual" || mutation.isPending ? (
                  <ActivityIndicator size="small" color="#0047FF" />
                ) : (
                  <ChevronRight size={20} color="#0047FF" />
                )}
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default LocationScreen;
