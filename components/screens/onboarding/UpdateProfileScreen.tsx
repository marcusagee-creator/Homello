import { useEffect, useMemo, useState } from "react";
import { View, Pressable, ActivityIndicator, Keyboard } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { router, useLocalSearchParams, useSegments } from "expo-router";
import BackIcon from "@/assets/icons/BackIcon";
import Avatar from "@/components/custom/Avatar";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { useFormik } from "formik";
import * as Yup from "yup";
import PencilIcon from "@/assets/icons/PencilIcon";
import { useAuthStore } from "@/store/useAuthStore";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import {
  updateUserMutation,
  uploadProfileImageMutation,
  sendPhoneOtpMutation,
} from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import { isValidPhoneNumber, ALLOWED_COUNTRIES } from "@/utils/formatters";
import { getOnboardingPrev, getOnboardingNext } from "@/utils/onboarding";
import { getPrimaryRole } from "@/utils/permissions/auth-abac";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import { useAddressAutocomplete } from "@/hooks/useAddressAutocomplete";
import { getPlaceLatLng, type PlaceSuggestion } from "@/utils/func/google-map";
import { useSettingModal } from "@/contexts/model-settings";
import CrosshairIcon from "@/assets/icons/CrosshairIcon";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import { ChevronRight } from "lucide-react-native";

type SelectedLocation = {
  placeId?: string | null;
  address: string;
  city?: string | null;
  state?: string | null;
  streetNumber?: string | null;
  route?: string | null;
  lat: number;
  lng: number;
};

const SellerProfileSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "First name must be at least 2 characters")
    .required("First name is required"),
  lastName: Yup.string()
    .min(2, "Last name must be at least 2 characters")
    .required("Last name is required"),
  phone: Yup.string()
    .matches(/^[0-9+]*$/, "Invalid phone number")
    .test("is-valid-phone", "Please enter a valid phone number", (value?: string) => {
      if (!value) return false;
      return ALLOWED_COUNTRIES.some((country) =>
        isValidPhoneNumber(value, country),
      );
    })
    .required("Phone number is required"),
  email: Yup.string()
    .email("Invalid email address")
    .required("Email address is required"),
});

const UpdateProfileScreen = () => {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const params = useLocalSearchParams<{ email?: string }>();
  const initialEmail =
    typeof params.email === "string" ? params.email.toLowerCase() : "";
  const roles = useAuthStore((s: any) => s.user?.roles);
  const userRole = getPrimaryRole(roles) as string;
  const { openModal } = useSettingModal();

  const [avatar, setAvatar] = useState<string | null>(null);
  const authUser = useAuthStore((s: any) => s.user);
  const updateUserStore = useAuthStore((s: any) => s.updateUser);
  const initialPreferredLocation = useMemo(() => {
    const location = authUser?.preferences?.preferredLocations?.[0];
    if (!location?.address) return null;

    return {
      placeId: location.placeId ?? null,
      address: location.address,
      city: location.city ?? null,
      state: location.state ?? null,
      streetNumber: location.streetNumber ?? null,
      route: location.route ?? null,
      lat: location.lat ?? 0,
      lng: location.lng ?? 0,
    } satisfies SelectedLocation;
  }, [authUser?.preferences?.preferredLocations]);
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocation | null>(initialPreferredLocation);
  const {
    query: locationQuery,
    setQuery: setLocationQuery,
    handleQueryChange: handleLocationQueryChange,
    isFocused: isLocationFocused,
    setIsFocused: setIsLocationFocused,
    suggestions: locationSuggestions,
    resolving: resolvingLocation,
    setResolving: setResolvingLocation,
    selectedAddress,
    setSelectedAddress,
  } = useAddressAutocomplete({
    initialValue: initialPreferredLocation?.address ?? "",
    types: "(cities)",
  });

  useEffect(() => {
    if (authUser?.profileImage?.url) {
      setAvatar(authUser.profileImage.url);
    }
  }, [authUser?.profileImage?.url]);

  useEffect(() => {
    setSelectedLocation(initialPreferredLocation);
    setLocationQuery(initialPreferredLocation?.address ?? "");
    setSelectedAddress(initialPreferredLocation?.address ?? null);
  }, [initialPreferredLocation, setLocationQuery, setSelectedAddress]);

  const uploadAvatarMutation = useMutation({
    mutationFn: async (payload: { base64: string }) => {
      // Calculate approximate size in bytes: (length * 3/4) - padding
      const sizeInBytes = (payload.base64.length * 3) / 4;
      const sizeInKB = sizeInBytes / 1024;
      const sizeInMB = sizeInKB / 1024;
      console.log(
        `Image Size: ${sizeInKB.toFixed(2)} KB (${sizeInMB.toFixed(2)} MB)`,
      );

      const result: any = await client.mutate({
        mutation: uploadProfileImageMutation,
        variables: {
          userId: authUser?.id,
          base64Image: payload.base64,
        },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: (data: any) => {
      const updated = data?.uploadProfileImage;
      if (updated?.profileImage?.url) {
        setAvatar(updated.profileImage.url);
      }
      if (updated) {
        updateUserStore({
          profileImage: updated.profileImage,
        });
      }
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Upload failed",
        text2: err.message || "Could not upload avatar",
      });
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: {
      firstName: string;
      lastName: string;
      phone: string;
      location: string;
    }) => {
      if (!authUser?.id) {
        throw new Error("No user");
      }

      if (!selectedLocation?.address) {
        throw new Error("Please select a verified location from the suggestions");
      }

      try {
        const result: any = await client.mutate({
          mutation: updateUserMutation,
          variables: {
            userId: authUser.id,
            input: {
              firstName: values.firstName,
              lastName: values.lastName,
              phone: values.phone,
              preferredLocations: [
                {
                  placeId: selectedLocation.placeId ?? undefined,
                  address: selectedLocation.address,
                  city: selectedLocation.city ?? undefined,
                  state: selectedLocation.state ?? undefined,
                  streetNumber: selectedLocation.streetNumber ?? undefined,
                  route: selectedLocation.route ?? undefined,
                  lat: selectedLocation.lat,
                  lng: selectedLocation.lng,
                },
              ],
            },
          },
        });
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }
        return result.data;
      } catch (err: any) {
        const gqlMessage =
          err?.graphQLErrors?.[0]?.message ||
          err?.networkError?.result?.errors?.[0]?.message ||
          err?.message;
        throw new Error(gqlMessage || "Could not update profile");
      }
    },
    onSuccess: async (data: any, submittedValues: any) => {
      if (data?.updateUser) {
        updateUserStore({
          firstName: data.updateUser.firstName,
          lastName: data.updateUser.lastName,
          phone: submittedValues?.phone ?? data.updateUser.phone,
          preferences: data.updateUser.preferences,
        });
        // Restore the user's original entered value into the Formik field so
        // enableReinitialize does not flash a country-code-prefixed number
        // (e.g., +44) back into the visible text input before navigation occurs.
        if (submittedValues?.phone != null) {
          setFieldValue("phone", submittedValues.phone, false);
        }
        if (selectedLocation?.address) {
          setFieldValue("location", selectedLocation.address, false);
        }
      }
      {
        const next = getOnboardingNext(userRole, currentPath);
        if (next) {
          if (next.endsWith("/verify-phone")) {
            const typedPhone = submittedValues?.phone || data.updateUser.phone || "";
            if (authUser?.id && typedPhone) {
              try {
                const otpRes: any = await client.mutate({
                  mutation: sendPhoneOtpMutation,
                  variables: {
                    input: { userId: authUser.id, phone: typedPhone },
                  },
                });
                if (otpRes.errors) {
                  throw new Error(otpRes.errors[0].message);
                }
              } catch (e: any) {
                Toast.show({
                  type: "error",
                  text1: "OTP Error",
                  text2: e?.message || "Could not send OTP",
                });
              }
            }
            router.navigate({
              pathname: next as any,
              params: { userId: authUser?.id || "", phone: typedPhone },
            });
          } else {
            router.navigate(next as any);
          }
          return;
        }
        router.replace("/(onboarding)/preferences");
      }
    },
    onError: (err: any) => {
      const message =
        err?.message || "Could not update profile. Please try again.";
      const isPhoneTaken = /phone/i.test(message);
      const isEmailTaken = /email/i.test(message);
      if (isPhoneTaken) {
        setFieldTouched("phone", true, false);
        setFieldError("phone", message);
      } else if (isEmailTaken) {
        setFieldTouched("email", true, false);
        setFieldError("email", message);
      }
      Toast.show({
        type: "error",
        text1: "Update failed",
        text2: message,
      });
    },
  });

  const {
    handleChange,
    handleBlur,
    handleSubmit,
    values,
    errors,
    touched,
    setFieldValue,
    setFieldError,
    setFieldTouched,
  } = useFormik<{
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    location: string;
  }>({
    initialValues: {
      firstName: authUser?.firstName ?? "",
      lastName: authUser?.lastName ?? "",
      phone: authUser?.phone ?? "",
      email: (authUser?.email ?? initialEmail) || "",
      location: initialPreferredLocation?.address ?? "",
    },
    enableReinitialize: true,
    validationSchema: SellerProfileSchema,
    onSubmit: (vals: {
      firstName: string;
      lastName: string;
      phone: string;
      email: string;
      location: string;
    }) => {
      if (
        !selectedLocation?.address ||
        vals.location.trim() !== selectedLocation.address
      ) {
        setFieldTouched("location", true, false);
        setFieldError(
          "location",
          "Select a verified location from the suggestions",
        );
        return;
      }

      mutation.mutate({
        firstName: vals.firstName,
        lastName: vals.lastName,
        phone: vals.phone,
        location: vals.location,
      });
    },
  });

  const handleLocationSelect = async (placeId: string) => {
    setResolvingLocation(placeId);
    try {
      const details = await getPlaceLatLng(placeId);
      if (!details?.address) {
        throw new Error("Could not verify that location. Please try another result.");
      }

      const nextLocation: SelectedLocation = {
        placeId,
        address: details.address,
        city: details.city ?? null,
        state: details.state ?? null,
        streetNumber: details.streetNumber ?? null,
        route: details.routeLong || details.routeShort || null,
        lat: details.lat,
        lng: details.lng,
      };

      setSelectedLocation(nextLocation);
      setSelectedAddress(details.address);
      setLocationQuery(details.address);
      setFieldValue("location", details.address);
      setFieldTouched("location", true, false);
      setFieldError("location", undefined);
      setIsLocationFocused(false);
      Keyboard.dismiss();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Location not verified",
        text2: err?.message || "Please select a valid location",
      });
    } finally {
      setResolvingLocation(null);
    }
  };

  const handleUseCurrentLocation = () => {
    openModal("locationPermissionModal", {
      onResult: (payload: {
        address: string;
        city?: string;
        state?: string;
        streetNumber?: string;
        route?: string;
        coords: { lat: number; lng: number };
      }) => {
        const nextLocation: SelectedLocation = {
          address: payload.address,
          city: payload.city ?? null,
          state: payload.state ?? null,
          streetNumber: payload.streetNumber ?? null,
          route: payload.route ?? null,
          lat: payload.coords.lat,
          lng: payload.coords.lng,
        };

        setSelectedLocation(nextLocation);
        setLocationQuery(payload.address);
        setSelectedAddress(payload.address);
        setFieldValue("location", payload.address);
        setFieldTouched("location", true, false);
        setFieldError("location", undefined);
        setIsLocationFocused(false);
      },
      onSkip: () => {},
    });
  };

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
    });
    if (!res.canceled && res.assets?.length) {
      const asset = res.assets[0];
      try {
        const manipulated = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 1024 } }],
          {
            compress: 0.6,
            format: ImageManipulator.SaveFormat.WEBP,
            base64: true,
          },
        );
        if (manipulated.uri) {
          setAvatar(manipulated.uri);
        } else if (asset.uri) {
          setAvatar(asset.uri);
        }
        if (manipulated.base64) {
          uploadAvatarMutation.mutate({ base64: manipulated.base64 });
        } else if (asset.base64) {
          uploadAvatarMutation.mutate({ base64: asset.base64 });
        }
      } catch (e) {
        if (asset.uri) setAvatar(asset.uri);
        if (asset.base64) {
          uploadAvatarMutation.mutate({ base64: asset.base64 });
        }
      }
    }
  };

  return (
    <View className="flex-1 bg-white">
      <CustomKeyBoardView className="flex-1 px-5">
        <View
          style={{
            paddingTop: top + 10,
          }}
          className="flex-row items-center"
        >
          <Pressable
            onPress={() => {
              const prev = getOnboardingPrev(userRole, currentPath);
              if (prev) router.replace(prev as any);
              else router.back();
            }}
            className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
          >
            <BackIcon />
          </Pressable>
          <CustomText size={16} className="ml-3 tracking-tight text-black">
            Profile creation
          </CustomText>
        </View>

        <View className="mt-4 flex-row h-[5px] gap-2 rounded-full overflow-hidden">
          <View className="h-full bg-[#E5E7EB] flex-1 rounded-full ml-auto" />
          <View className="h-full bg-primary flex-1 rounded-full ml-auto" />
          <View className="h-full bg-[#E5E7EB] flex-1 rounded-full ml-auto" />
        </View>

        <CustomText
          size={26}
          className="font-semibold max-w-[80%] tracking-tight mt-12 text-black"
        >
          Fill your information below
        </CustomText>
        <CustomText size={12} className="text-[#53587A] tracking-tight mt-2">
          You can edit this later on your account setting.
        </CustomText>

        <View className="items-center mt-10">
          <View className="w-[120px] h-[120px] rounded-full bg-black/5 items-center justify-center relative">
            <Avatar
              img={avatar || undefined}
              alt="Seller avatar"
              width={120}
              height={120}
              innerClassName="rounded-full"
              showDefaultAvatar={true}
            />
            <Pressable
              onPress={pickAvatar}
              className="w-10 h-10 rounded-full bg-primary items-center justify-center absolute -bottom-1 -right-1"
            >
              <PencilIcon color="white" size={20} />
            </Pressable>
          </View>
        </View>

        <View className="mt-10 gap-4">
          <CustomInput
            type="text"
            placeholder="John"
            className="w-full"
            value={values.firstName}
            onChangeText={handleChange("firstName")}
            onBlur={handleBlur("firstName")}
            hideIcon
            error={
              touched.firstName && typeof errors.firstName === "string"
                ? errors.firstName
                : undefined
            }
          />
          <CustomInput
            type="text"
            placeholder="Doe"
            className="w-full"
            value={values.lastName}
            onChangeText={handleChange("lastName")}
            onBlur={handleBlur("lastName")}
            hideIcon
            error={
              touched.lastName && typeof errors.lastName === "string"
                ? errors.lastName
                : undefined
            }
          />
          <CustomInput
            type="phone"
            placeholder="Phone number"
            className="w-full"
            value={values.phone}
            onChangeText={(v: string) => {
              const cleaned = v.replace(/[^0-9+]/g, "");
              setFieldValue("phone", cleaned);
            }}
            onBlur={handleBlur("phone")}
            keyboardType="phone-pad"
            hideIcon
            error={
              touched.phone && typeof errors.phone === "string"
                ? errors.phone
                : undefined
            }
          />
          <View>
            <CustomInput
              type="text"
              label="Location"
              placeholder="Search for your city or area"
              className="w-full"
              value={values.location}
              onChangeText={(value: string) => {
                setSelectedLocation(null);
                setSelectedAddress(null);
                setFieldValue("location", value);
                handleLocationQueryChange(value);
              }}
              onFocus={() => setIsLocationFocused(true)}
              onBlur={() => {
                setTimeout(() => setIsLocationFocused(false), 200);
                handleBlur("location");
              }}
              hideIcon
              autoCapitalize="words"
              error={
                touched.location && typeof errors.location === "string"
                  ? errors.location
                  : undefined
              }
              rightIcon={
                <Pressable
                  onPress={handleUseCurrentLocation}
                  className="w-9 h-9 rounded-full bg-primary items-center justify-center"
                >
                  <CrosshairIcon size={16} color="#FFFFFF" />
                </Pressable>
              }
            />
            <CustomText size={12} className="text-[#6B7280] tracking-tight mt-2">
              Choose a real location from the verified suggestions.
            </CustomText>

            {isLocationFocused && locationQuery.trim().length >= 2 && (
              <View className="mt-3 rounded-[20px] border border-black/10 bg-white overflow-hidden">
                {locationSuggestions.map((suggestion: PlaceSuggestion, index: number) => (
                  <Pressable
                    key={suggestion.placeId}
                    onPress={() => handleLocationSelect(suggestion.placeId)}
                    className={`px-4 py-4 flex-row items-center ${index > 0 ? "border-t border-[#E4E9F2]" : ""}`}
                  >
                    <MapPinIcon size={18} color="#6B7280" />
                    <View className="flex-1 ml-3">
                      <CustomText size={14} className="text-black tracking-tight">
                        {suggestion.structured_formatting?.main_text ||
                          suggestion.description}
                      </CustomText>
                      {!!suggestion.structured_formatting?.secondary_text && (
                        <CustomText size={12} className="text-[#6B7280] mt-1">
                          {suggestion.structured_formatting.secondary_text}
                        </CustomText>
                      )}
                    </View>
                    {resolvingLocation === suggestion.placeId ? (
                      <ActivityIndicator size="small" color="#0047FF" />
                    ) : (
                      <ChevronRight size={18} color="#9CA3AF" />
                    )}
                  </Pressable>
                ))}

                {!locationSuggestions.length && !resolvingLocation && (
                  <View className="px-4 py-5">
                    <CustomText size={13} className="text-[#6B7280]">
                      No verified locations found. Try a city, neighborhood, or region.
                    </CustomText>
                  </View>
                )}
              </View>
            )}
          </View>
          <CustomInput
            type="email"
            placeholder="johndoe5555@yourmail.com"
            autoCapitalize="none"
            className="w-full"
            value={values.email}
            onChangeText={(v: string) => setFieldValue("email", v.toLowerCase())}
            onBlur={handleBlur("email")}
            editable={false}
            error={
              touched.email && typeof errors.email === "string"
                ? errors.email
                : undefined
            }
            hideIcon
          />
        </View>
      </CustomKeyBoardView>

      <View className="px-5" style={{ paddingBottom: bottom + hp(2) }}>
        <CustomButton
          label="Continue"
          className="mt-6 mb-0"
          onPress={() => handleSubmit()}
          loading={(mutation as any).isPending}
          disabled={(mutation as any).isPending}
        />
      </View>
    </View>
  );
};

export default UpdateProfileScreen;
