import { useEffect, useMemo, useState } from "react";
import {
  View,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { router, type Href } from "expo-router";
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
import {
  ALLOWED_COUNTRIES,
  isValidPhoneNumber,
  formatE164,
} from "@/utils/formatters";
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

const phonesMatch = (a?: string | null, b?: string | null) => {
  const left = formatE164(a || "");
  const right = formatE164(b || "");
  return !!left && !!right && left === right;
};

const EditProfileSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "First name must be at least 2 characters")
    .required("First name is required"),
  lastName: Yup.string()
    .min(2, "Last name must be at least 2 characters")
    .required("Last name is required"),
  phone: Yup.string()
    .matches(/^[0-9+]*$/, "Invalid phone number")
    .test("is-valid-phone", "Please enter a valid phone number", (value) => {
      if (!value) return false;
      return ALLOWED_COUNTRIES.some((country) =>
        isValidPhoneNumber(value, country),
      );
    })
    .required("Phone number is required"),
  bio: Yup.string().max(500, "Bio must be at most 500 characters"),
  location: Yup.string().required("Location is required"),
});

const EditProfileScreen = () => {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const { openModal } = useSettingModal();
  const [avatar, setAvatar] = useState<string | null>(null);
  const authUser = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);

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
      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Profile image updated successfully",
      });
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
      email: string;
      bio?: string;
      location: string;
    }) => {
      if (!authUser?.id) {
        throw new Error("No user");
      }

      const formattedPhone = formatE164(values.phone);
      if (!formattedPhone) {
        throw new Error("Please enter a valid phone number");
      }
      if (!selectedLocation?.address) {
        throw new Error(
          "Please select a verified location from the suggestions",
        );
      }

      const phoneChanged = !phonesMatch(authUser.phone, values.phone);

      try {
        const input: Record<string, any> = {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          bio: values.bio,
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
        };

        // When phone changes, uniqueness + ownership are proven via OTP.
        // sendPhoneOtp updates the phone after the availability check.
        if (!phoneChanged) {
          input.phone = formattedPhone;
        }

        const result: any = await client.mutate({
          mutation: updateUserMutation,
          variables: {
            userId: authUser.id,
            input,
          },
        });
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }

        if (phoneChanged) {
          const otpRes: any = await client.mutate({
            mutation: sendPhoneOtpMutation,
            variables: {
              input: { userId: authUser.id, phone: formattedPhone },
            },
          });
          if (otpRes.errors) {
            throw new Error(otpRes.errors[0].message);
          }
          if (!otpRes.data?.sendPhoneOtp?.success) {
            throw new Error(
              otpRes.data?.sendPhoneOtp?.message || "Could not send OTP",
            );
          }
        }

        return {
          data: result.data,
          phoneChanged,
          formattedPhone,
        };
      } catch (err: any) {
        const gqlMessage =
          err?.graphQLErrors?.[0]?.message ||
          err?.networkError?.result?.errors?.[0]?.message ||
          err?.message;
        throw new Error(gqlMessage || "Could not update profile");
      }
    },
    onSuccess: async (
      result: {
        data: any;
        phoneChanged: boolean;
        formattedPhone: string;
      },
      submittedValues: any,
    ) => {
      const data = result.data;
      if (data?.updateUser) {
        updateUserStore({
          firstName: data.updateUser.firstName,
          lastName: data.updateUser.lastName,
          phone: result.phoneChanged
            ? result.formattedPhone
            : data.updateUser.phone,
          email: data.updateUser.email,
          preferences: data.updateUser.preferences,
          userDetails: {
            ...authUser?.userDetails,
            bio: data.updateUser.userDetails?.bio,
            ...(result.phoneChanged ? { isPhoneVerified: false } : {}),
          },
        });
        // Restore user's original input so auto-formatted country codes
        // (e.g., +44) do not flash back into the visible input
        if (submittedValues?.phone != null) {
          setFieldValue("phone", submittedValues.phone, false);
        }
        if (selectedLocation?.address) {
          setFieldValue("location", selectedLocation.address, false);
        }
      }

      if (result.phoneChanged) {
        Toast.show({
          type: "success",
          text1: "Verify your phone",
          text2: "We sent an OTP to confirm your new number",
        });
        router.push({
          pathname: "/verify-phone" as Href,
          params: {
            userId: authUser?.id || "",
            phone: result.formattedPhone,
            source: "edit-profile",
          },
        });
        return;
      }

      Toast.show({
        type: "success",
        text1: "Success",
        text2: "Profile updated successfully",
      });
      router.back();
    },
    onError: (err: any) => {
      const message = err?.message || "Could not update profile";
      if (/phone/i.test(message)) {
        setFieldTouched("phone", true, false);
        setFieldError("phone", message);
      } else if (/email/i.test(message)) {
        setFieldTouched("email", true, false);
        setFieldError("email", message);
      } else if (/location/i.test(message)) {
        setFieldTouched("location", true, false);
        setFieldError("location", message);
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
    bio: string;
    location: string;
  }>({
    initialValues: {
      firstName: authUser?.firstName ?? "",
      lastName: authUser?.lastName ?? "",
      phone: authUser?.phone ?? "",
      email: authUser?.email ?? "",
      bio: authUser?.userDetails?.bio ?? "",
      location: initialPreferredLocation?.address ?? "",
    },
    enableReinitialize: true,
    validationSchema: EditProfileSchema,
    onSubmit: (vals) => {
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
        bio: vals.bio,
        email: vals.email,
        location: vals.location,
      });
    },
  });

  const handleLocationSelect = async (placeId: string) => {
    setResolvingLocation(placeId);
    try {
      const details = await getPlaceLatLng(placeId);
      if (!details?.address) {
        throw new Error(
          "Could not verify that location. Please try another result.",
        );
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
            onPress={() => router.back()}
            className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
          >
            <BackIcon />
          </Pressable>
          <CustomText size={18} className="ml-3 font-bold text-black">
            Edit Profile
          </CustomText>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          className="mt-8"
          keyboardShouldPersistTaps="handled"
        >
          <View className="items-center mb-10">
            <View className="w-[120px] h-[120px] rounded-full bg-black/5 items-center justify-center relative">
              <Avatar
                img={avatar || undefined}
                alt="Profile avatar"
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

          <View className="gap-4 pb-6">
            <View>
              <CustomText size={14} className="mb-2 font-medium text-gray-700">
                First Name
              </CustomText>
              <CustomInput
                type="text"
                placeholder="First Name"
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
            </View>

            <View>
              <CustomText size={14} className="mb-2 font-medium text-gray-700">
                Last Name
              </CustomText>
              <CustomInput
                type="text"
                placeholder="Last Name"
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
            </View>

            <View>
              <CustomText size={14} className="mb-2 font-medium text-gray-700">
                Phone Number
              </CustomText>
              <CustomInput
                type="phone"
                placeholder="Phone Number"
                className="w-full"
                value={values.phone}
                onChangeText={(v) => {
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
              {!phonesMatch(authUser?.phone, values.phone) &&
                !!values.phone.trim() && (
                  <CustomText
                    size={12}
                    className="text-[#6B7280] tracking-tight mt-2"
                  >
                    Changing your number requires OTP verification and must not
                    already be used by another account.
                  </CustomText>
                )}
            </View>

            <View className="opacity-50">
              <CustomText size={14} className="mb-2 font-medium text-gray-700">
                Email Address
              </CustomText>
              <CustomInput
                type="email"
                placeholder="johndoe5555@yourmail.com"
                autoCapitalize="none"
                className="w-full bg-gray-50"
                value={values.email}
                editable={false}
                hideIcon
              />
            </View>

            <View style={{ zIndex: 20 }}>
              <CustomText size={14} className="mb-2 font-medium text-gray-700">
                Location
              </CustomText>
              <CustomInput
                type="text"
                placeholder="Search for your city or area"
                className="w-full"
                value={values.location}
                onChangeText={(value) => {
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
              <CustomText
                size={12}
                className="text-[#6B7280] tracking-tight mt-2"
              >
                Choose a real location from the verified suggestions.
              </CustomText>

              {isLocationFocused && locationQuery.trim().length >= 2 && (
                <View className="mt-3 rounded-[20px] border border-black/10 bg-white overflow-hidden">
                  {locationSuggestions.map(
                    (suggestion: PlaceSuggestion, index: number) => (
                      <Pressable
                        key={suggestion.placeId}
                        onPress={() =>
                          handleLocationSelect(suggestion.placeId)
                        }
                        className={`px-4 py-4 flex-row items-center ${index > 0 ? "border-t border-[#E4E9F2]" : ""}`}
                      >
                        <MapPinIcon size={18} color="#6B7280" />
                        <View className="flex-1 ml-3">
                          <CustomText
                            size={14}
                            className="text-black tracking-tight"
                          >
                            {suggestion.structured_formatting?.main_text ||
                              suggestion.description}
                          </CustomText>
                          {!!suggestion.structured_formatting
                            ?.secondary_text && (
                            <CustomText
                              size={12}
                              className="text-[#6B7280] mt-1"
                            >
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
                    ),
                  )}

                  {!locationSuggestions.length && !resolvingLocation && (
                    <View className="px-4 py-5">
                      <CustomText size={13} className="text-[#6B7280]">
                        No verified locations found. Try a city, neighborhood,
                        or region.
                      </CustomText>
                    </View>
                  )}
                </View>
              )}
            </View>

            <View>
              <CustomText size={14} className="mb-2 font-medium text-gray-700">
                Bio
              </CustomText>
              <CustomInput
                type="text"
                placeholder="Tell us about yourself..."
                className="w-full h-32"
                multiline
                textAlignVertical="top"
                value={values.bio}
                onChangeText={handleChange("bio")}
                onBlur={handleBlur("bio")}
                hideIcon
                error={
                  touched.bio && typeof errors.bio === "string"
                    ? errors.bio
                    : undefined
                }
              />
            </View>
          </View>
        </ScrollView>
      </CustomKeyBoardView>

      <View className="px-5" style={{ paddingBottom: bottom + hp(2) }}>
        <CustomButton
          label={
            !phonesMatch(authUser?.phone, values.phone) && !!values.phone.trim()
              ? "Save & Verify Phone"
              : "Save Changes"
          }
          className="mt-6 mb-0"
          onPress={() => handleSubmit()}
          loading={mutation.isPending}
          disabled={mutation.isPending}
        />
      </View>
    </View>
  );
};

export default EditProfileScreen;
