import React, { useMemo, useCallback, useEffect } from "react";
import { Pressable, View, ActivityIndicator } from "react-native";
import { router, type Href } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import PostPropertyScaffold from "./components/PostPropertyScaffold";
import { cn } from "@/utils/cn";
import { toast } from "@/utils/toast";
import { draftService } from "@/lib/services/draftService";
import { usePostPropertyStore } from "@/store/usePostPropertyStore";
import DraftOrdersOutlineRounded from "@/assets/icons/DraftOrdersOutlineRounded";
import { Search, ChevronRight } from "lucide-react-native";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import { useAddressAutocomplete } from "@/hooks/useAddressAutocomplete";
import { getPlaceLatLng, type PlaceSuggestion, getCoordinatesFromZipCode } from "@/utils/func/google-map";

const LocationScreen = () => {
  const streetAddress = usePostPropertyStore((s) => s.streetAddress);
  const setStreetAddress = usePostPropertyStore((s) => s.setStreetAddress);
  const city = usePostPropertyStore((s) => s.city);
  const setCity = usePostPropertyStore((s) => s.setCity);
  const state = usePostPropertyStore((s) => s.state);
  const setState = usePostPropertyStore((s) => s.setState);
  const zipCode = usePostPropertyStore((s) => s.zipCode);
  const setZipCode = usePostPropertyStore((s) => s.setZipCode);
  const confirmedCoords = usePostPropertyStore((s) => s.confirmedCoords);
  const setConfirmedCoords = usePostPropertyStore((s) => s.setConfirmedCoords);

  const hasData = streetAddress || city || state || zipCode;

  const handleGoBack = () => {
    router.back();
  };

  const formik = useFormik({
    initialValues: {
      streetAddress: streetAddress ?? "",
      city: city ?? "",
      state: state ?? "",
      zipCode: zipCode ?? "",
    },
    enableReinitialize: true,
    validateOnMount: true,
    validationSchema: Yup.object({
      streetAddress: Yup.string().trim().required("Street address is required"),
      city: Yup.string().trim().required("City is required"),
      state: Yup.string().trim().required("State is required"),
      zipCode: Yup.string()
        .trim()
        .required("Zip code is required"),
    }),
    onSubmit: async (values) => {
      // If we don't have coordinates, try to get them from the zip code as a fallback
      if (!confirmedCoords && values.zipCode) {
        try {
          const coords = await getCoordinatesFromZipCode(values.zipCode);
          if (coords) {
            setConfirmedCoords({ lat: coords.latitude, lng: coords.longitude });
          }
        } catch (error) {
          console.log("Error getting fallback coordinates:", error);
        }
      }
      router.push("/post-property/features" as unknown as Href);
    },
  });

  const {
    query,
    setQuery,
    handleQueryChange,
    isFocused,
    setIsFocused,
    suggestions,
    clearSuggestions,
    resolving,
    setResolving,
    setSelectedAddress,
    selectedAddress,
  } = useAddressAutocomplete({
    initialValue: streetAddress || "",
  });

  // Sync with formik and store
  useEffect(() => {
    formik.setFieldValue("streetAddress", query);
    setStreetAddress(query);

    // Only clear coordinates if the user is typing something different from the last SELECTED address.
    // This prevents clearing coordinates when the selection itself updates the query.
    if (selectedAddress && query !== selectedAddress && query !== streetAddress) {
      setConfirmedCoords(null);
    }
  }, [query, selectedAddress]);

  const handleSelectSuggestion = useCallback(
    async (suggestion: PlaceSuggestion) => {
      setResolving(suggestion.placeId);
      clearSuggestions();

      // Immediately update input to the selected suggestion
      setQuery(suggestion.description);
      setSelectedAddress(suggestion.description);

      try {
        const details = await getPlaceLatLng(suggestion.placeId);
        if (details?.address_components) {
          let streetNumber = "";
          let route = "";
          let city = "";
          let state = "";
          let zip = "";

          details.address_components.forEach((component: any) => {
            const types = component.types;
            if (types.includes("street_number")) {
              streetNumber = component.long_name;
            } else if (types.includes("route")) {
              route = component.long_name;
            } else if (types.includes("locality")) {
              city = component.long_name;
            } else if (types.includes("administrative_area_level_1")) {
              state = component.long_name;
            } else if (types.includes("postal_code")) {
              zip = component.long_name;
            }
          });

          const fullStreet = `${streetNumber} ${route}`.trim();
          // Update to the full street address if it's more precise
          if (fullStreet) {
            setQuery(fullStreet);
            setSelectedAddress(fullStreet);
          }

          formik.setFieldValue("city", city);
          formik.setFieldValue("state", state);
          formik.setFieldValue("zipCode", zip);

          setCity(city);
          setState(state);
          setZipCode(zip);

          if (details.lat && details.lng) {
            setConfirmedCoords({ lat: details.lat, lng: details.lng });
          }
        }
      } catch (error) {
        console.log("Error resolving place details:", error);
      } finally {
        setResolving(null);
      }
    },
    [
      setQuery,
      setSelectedAddress,
      setCity,
      setState,
      setZipCode,
      setConfirmedCoords,
      formik.setFieldValue,
    ],
  );

  const canContinue = useMemo(
    () => formik.isValid,
    [formik.isValid],
  );

  return (
    <PostPropertyScaffold
      title="Step: 2 Location"
      step={2}
      totalSteps={4}
      onBack={handleGoBack}
      bottom={
        <View className="flex-row items-center gap-3">
          <Pressable
            disabled={!hasData}
            onPress={async () => {
              const saved = await draftService.saveDraft(
                usePostPropertyStore.getState(),
              );
              usePostPropertyStore.getState().setDraftId(saved.draftId);
              toast.success("Saved as draft");
              router.replace("/(tabs)");
            }}
            className={cn(
              "flex-row items-center gap-2 px-4 h-[56px] rounded-[18px] border border-black/10 bg-white",
              !hasData && "opacity-50",
            )}
          >
            <DraftOrdersOutlineRounded
              size={22}
              color={!hasData ? "#9CA3AF" : "#111827"}
            />
            <CustomText
              size={14}
              className={cn(
                "font-semibold",
                !hasData ? "text-gray-400" : "text-black",
              )}
            >
              Save as draft
            </CustomText>
          </Pressable>

          <View className="flex-1">
            <CustomButton
              label="Next →"
              className="mb-0 rounded-[18px]"
              height={56}
              disabled={!canContinue}
              onPress={() => formik.handleSubmit()}
            />
          </View>
        </View>
      }
    >
      <View className="gap-4">
        <View className="z-50">
          <CustomText size={14} className="text-black font-semibold mb-2">
            Street address
          </CustomText>
          <View className="relative">
            <CustomInput
              value={query}
              onChangeText={handleQueryChange}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                formik.setFieldTouched("streetAddress", true);
                setTimeout(() => setIsFocused(false), 200);
              }}
              placeholder="Enter street address"
              placeholderTextColor="#9CA3AF"
              autoCorrect={false}
              inputContainerClassName={cn("pr-12", !!confirmedCoords && "border-green-500/50")}
              hideIcon
              error={
                formik.touched.streetAddress && formik.errors.streetAddress
                  ? formik.errors.streetAddress
                  : undefined
              }
            />
            {!confirmedCoords && query.length > 3 && !formik.values.zipCode && (
              <CustomText size={12} className="text-amber-600 mt-1">
                Select from suggestions or enter details manually below
              </CustomText>
            )}
            <View className="absolute right-4 top-[18px]">
              {resolving ? (
                <ActivityIndicator size="small" color="#000000" />
              ) : (
                <Search size={20} color="#000000" />
              )}
            </View>

            {isFocused && suggestions.length > 0 && (
              <View className="absolute top-[60px] left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                {suggestions.map((suggestion) => (
                  <Pressable
                    key={suggestion.placeId}
                    onPress={() => handleSelectSuggestion(suggestion)}
                    className="flex-row items-center p-4 border-b border-gray-100 active:bg-gray-50"
                  >
                    <View className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center mr-3">
                      <MapPinIcon width={16} height={16} color="#666" />
                    </View>
                    <View className="flex-1">
                      <CustomText
                        size={14}
                        className="text-black"
                        numberOfLines={1}
                      >
                        {suggestion.description}
                      </CustomText>
                    </View>
                    <ChevronRight size={16} color="#999" />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>

        <View>
          <CustomText size={14} className="text-black font-semibold mb-2">
            City
          </CustomText>
          <CustomInput
            value={formik.values.city}
            onChangeText={(t) => {
              formik.setFieldValue("city", t);
              setCity(t);
            }}
            onBlur={() => formik.setFieldTouched("city", true)}
            placeholder="Enter your city"
            placeholderTextColor="#9CA3AF"
            autoCorrect={false}
            hideIcon
            error={
              formik.touched.city && formik.errors.city
                ? formik.errors.city
                : undefined
            }
          />
        </View>

        <View>
          <CustomText size={14} className="text-black font-semibold mb-2">
            State
          </CustomText>
          <CustomInput
            value={formik.values.state}
            onChangeText={(t) => {
              formik.setFieldValue("state", t);
              setState(t);
            }}
            onBlur={() => formik.setFieldTouched("state", true)}
            placeholder="Enter your state"
            placeholderTextColor="#9CA3AF"
            autoCorrect={false}
            hideIcon
            error={
              formik.touched.state && formik.errors.state
                ? formik.errors.state
                : undefined
            }
          />
        </View>

        <View>
          <CustomText size={14} className="text-black font-semibold mb-2">
            Zip code
          </CustomText>
          <CustomInput
            value={formik.values.zipCode}
            onChangeText={(t) => {
              const numericValue = t.replace(/[^0-9]/g, "");
              formik.setFieldValue("zipCode", numericValue);
              setZipCode(numericValue);
            }}
            onBlur={() => formik.setFieldTouched("zipCode", true)}
            placeholder="Enter your zip code"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            hideIcon
            error={
              formik.touched.zipCode && formik.errors.zipCode
                ? formik.errors.zipCode
                : undefined
            }
          />
        </View>
      </View>
    </PostPropertyScaffold>
  );
};

export default LocationScreen;
