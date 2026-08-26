import { View, ActivityIndicator, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomInput from "@/components/input/CustomInput";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import { useAuthStore } from "@/store";
import { Search, ChevronRight } from "lucide-react-native";
import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { cn } from "@/utils/cn";
import {
  isValidPhoneNumber,
  ALLOWED_COUNTRIES,
  stripNonDigits,
} from "@/utils/formatters";
import { getPlaceLatLng, type PlaceSuggestion } from "@/utils/func/google-map";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import { useAddressAutocomplete } from "@/hooks/useAddressAutocomplete";

const PersonalDetailsScreen = () => {
  const {
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    phoneNumber,
    setPhoneNumber,
    currentStreetAddress,
    setCurrentStreetAddress,
    currentUnit,
    setCurrentUnit,
    currentCity,
    setCurrentCity,
    currentState,
    setCurrentState,
    currentZipCode,
    setCurrentZipCode,
    setLatitude,
    setLongitude,
  } = usePreQualificationStore();
  const { user } = useAuthStore();
  const [phoneError, setPhoneError] = useState("");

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
    selectedAddress,
    setSelectedAddress,
  } = useAddressAutocomplete({
    initialValue: currentStreetAddress || "",
  });

  // Sync with store
  useEffect(() => {
    setCurrentStreetAddress(query);
  }, [query, setCurrentStreetAddress]);

  // Handle initial store value
  useEffect(() => {
    if (currentStreetAddress && !query) {
      setQuery(currentStreetAddress);
    }
  }, []);

  const visibleSuggestions = useMemo(() => suggestions, [suggestions]);

  useEffect(() => {
    if (user) {
      if (!firstName) {
        setFirstName(user.firstName || "");
      }
      if (!lastName) {
        setLastName(user.lastName || "");
      }
      if (!email) {
        setEmail(user.email || "");
      }
      if (!phoneNumber) {
        setPhoneNumber(user.phone || "");
      }
    }
  }, [user]);

  const handlePhoneChange = useCallback(
    (text: string) => {
      const cleaned = text.startsWith("+")
        ? "+" + stripNonDigits(text)
        : stripNonDigits(text);
      setPhoneNumber(cleaned);

      if (
        phoneError &&
        ALLOWED_COUNTRIES.some((country) =>
          isValidPhoneNumber(cleaned, country),
        )
      ) {
        setPhoneError("");
      }
    },
    [phoneError, setPhoneNumber],
  );

  const handlePhoneBlur = () => {
    if (
      phoneNumber &&
      !ALLOWED_COUNTRIES.some((country) =>
        isValidPhoneNumber(phoneNumber, country),
      )
    ) {
      setPhoneError("Please enter a valid phone number");
    } else {
      setPhoneError("");
    }
  };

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
          setCurrentCity(city);
          setCurrentState(state);
          setCurrentZipCode(zip);

          if (details.lat && details.lng) {
            setLatitude(details.lat);
            setLongitude(details.lng);
          }
        }
      } catch (error) {
        console.log("Error resolving place details:", error);
      } finally {
        setResolving(null);
      }
    },
    [
      setCurrentStreetAddress,
      setSelectedAddress,
      setCurrentCity,
      setCurrentState,
      setCurrentZipCode,
      setLatitude,
      setLongitude,
    ],
  );

  return (
    <View className="gap-y-6 pb-10">
      <View>
        <CustomText size={28} className={cn("text-black font-bold mt-2")}>
          Just a few more details
        </CustomText>
        <CustomText className="text-black/50 text-base  mt-2" size={14}>
          We’ll use this information to fill our the paperwork for you, so you
          don’t have to. We will never sell your information to third party
          lenders without your consent.
        </CustomText>
      </View>

      <View className="gap-y-4 mt-4">
        <CustomInput
          label="First name*"
          placeholder="Enter first name"
          value={firstName || ""}
          onChangeText={setFirstName}
          hideIcon
        />

        <CustomInput
          label="Last name*"
          placeholder="Enter last name"
          value={lastName || ""}
          onChangeText={setLastName}
          hideIcon
        />

        <CustomInput
          label="Phone number*"
          placeholder="Enter phone number"
          value={phoneNumber || ""}
          onChangeText={handlePhoneChange}
          onBlur={handlePhoneBlur}
          keyboardType="phone-pad"
          error={phoneError}
          hideIcon
        />

        <CustomInput
          label="Email address*"
          placeholder="Enter email address"
          value={email || ""}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          hideIcon
        />

        <View className="z-50">
          <CustomText
            className="text-black tracking-tight font-semibold mb-2"
            size={14}
          >
            Your current street address*
          </CustomText>
          <View className="relative">
            <CustomInput
              placeholder="Search street address"
              value={query}
              onChangeText={handleQueryChange}
              inputContainerClassName="pr-12"
              hideIcon
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                // Delay hiding suggestions to allow for press
                setTimeout(() => setIsFocused(false), 200);
              }}
            />
            <View className="absolute right-4 top-[18px]">
              {resolving ? (
                <ActivityIndicator size="small" color="#000000" />
              ) : (
                <Search size={20} color="#000000" />
              )}
            </View>

            {isFocused && visibleSuggestions.length > 0 && (
              <View className="absolute top-[60px] left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                {visibleSuggestions.map((suggestion) => (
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

        <CustomInput
          label="Unit"
          placeholder="Unit number (optional)"
          value={currentUnit || ""}
          onChangeText={setCurrentUnit}
          hideIcon
        />

        <CustomInput
          label="City*"
          placeholder="Enter city"
          value={currentCity || ""}
          onChangeText={setCurrentCity}
          hideIcon
        />

        <CustomInput
          label="State*"
          placeholder="Enter state"
          value={currentState || ""}
          onChangeText={setCurrentState}
          hideIcon
        />

        <CustomInput
          label="Zip code*"
          placeholder="Enter zip code"
          value={currentZipCode || ""}
          onChangeText={(t) => setCurrentZipCode(stripNonDigits(t))}
          keyboardType="number-pad"
          maxLength={5}
          hideIcon
        />
      </View>
    </View>
  );
};

export default PersonalDetailsScreen;
