import React, { useState } from "react";
import {
  View,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  TextInput,
} from "react-native";
import CustomText from "@/components/text/CustomText";
import { useSettingModal } from "@/contexts/model-settings";
import { BlurView } from "expo-blur";
import useInsets from "@/hooks/useInsets";
import CustomDateInput from "@/components/input/CustomDateInput";
import CustomInput from "@/components/input/CustomInput";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import {
  updateProfessionalDetailsMutation,
  userProfessionalDetailsQuery,
} from "@/lib/graphql/professionalMutations";
import { useAuthStore } from "@/store/useAuthStore";
import { LicenseDetailInput } from "@/lib/graphql/graphql.schema";
import { useAddressAutocomplete } from "@/hooks/useAddressAutocomplete";
import { getPlaceLatLng } from "@/utils/func/google-map";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import { ChevronRight } from "lucide-react-native";
import { isProfessional } from "@/utils/permissions/auth-abac";

const defaultLicenseType = (roles?: (string | null)[] | null) => {
  const professionalRole = roles?.find((role) =>
    isProfessional(role ? [role] : []),
  );
  return professionalRole || "Agent";
};

const validationSchema = Yup.object().shape({
  state: Yup.string().required("State is required"),
  licenseNumber: Yup.string().required("License number is required"),
  expirationDate: Yup.string().required("Expiration date is required"),
});

const AddLicenseModal: React.FC = () => {
  const queryClient = useQueryClient();
  const { modals, closeModal } = useSettingModal();
  const visible = !!modals?.addLicenseModal || false;
  const { bottom } = useInsets();
  const [hide, setHide] = useState(false);
  const { user, updateUser } = useAuthStore();

  const handleClose = () => {
    resetForm();
    setQuery("");
    setSelectedAddress(null);
    setIsFocused(false);
    setResolving(null);
    closeModal("addLicenseModal");
  };

  const { data: professionalDetails, isLoading: isQueryLoading } = useQuery({
    queryKey: ["user-professional-details"],
    queryFn: async () => {
      const result: any = await client.query({
        query: userProfessionalDetailsQuery,
        fetchPolicy: "network-only",
      });
      return result.data?.userProfessionalDetails?.[0] || {};
    },
    enabled: visible,
  });

  const addLicenseMutation = useMutation({
    mutationFn: async (newLicense: LicenseDetailInput) => {
      const existingProfessionalDetails = professionalDetails || {};
      const existingLicenses =
        existingProfessionalDetails.realEstateLicenseIds || [];

      // Append new license
      const updatedLicenses = [...existingLicenses, newLicense].map(
        (license) => ({
          type: license?.type || defaultLicenseType(user?.roles),
          state: license?.state || "",
          licenseNumber: license?.licenseNumber || "",
          expiration: license?.expiration || "",
        }),
      );

      const result: any = await client.mutate({
        mutation: updateProfessionalDetailsMutation,
        variables: {
          input: {
            realEstateLicenseIds: updatedLicenses,
            // Keep existing MLS and service areas
            mlsIds: existingProfessionalDetails.mlsIds?.map((id: any) => ({
              type: id?.type || "",
              state: id?.state || "",
              licenseNumber: id?.licenseNumber || "",
              expiration: id?.expiration || "",
            })) || [],
            serviceAreaLocation:
              existingProfessionalDetails.serviceAreaLocation?.map(
                (loc: any) => ({
                  placeId: loc?.placeId || "",
                  address: loc?.address || "",
                  lat: loc?.lat || 0,
                  lng: loc?.lng || 0,
                }),
              ) || [],
          },
        },
      });

      if (result.errors && result.errors.length > 0) {
        throw new Error(result.errors[0].message);
      }

      return result.data?.updateProfessionalDetails;
    },
    onSuccess: (updatedDetails) => {
      queryClient.invalidateQueries({
        queryKey: ["user-professional-details"],
      });
      // Also update auth store for consistency if it's already used in the profile screen
      if (user?.userDetails) {
        updateUser({
          userDetails: {
            ...user.userDetails,
            professionalDetails: [updatedDetails],
          },
        });
      }
      handleClose();
    },
    onError: (error) => {
      console.log("Error adding license:", error);
    },
  });

  const {
    values,
    errors,
    touched,
    setFieldValue,
    handleSubmit,
    handleBlur,
    resetForm,
  } = useFormik({
    initialValues: {
      state: "",
      licenseNumber: "",
      expirationDate: "",
    },
    validationSchema,
    onSubmit: (values) => {
      addLicenseMutation.mutate({
        type: defaultLicenseType(user?.roles),
        state: values.state,
        licenseNumber: values.licenseNumber,
        expiration: values.expirationDate,
      });
    },
  });

  // Use address autocomplete for US states specifically
  const {
    query,
    setQuery,
    handleQueryChange,
    isFocused,
    setIsFocused,
    suggestions,
    setSuggestions,
    resolving,
    setResolving,
    selectedAddress,
    setSelectedAddress,
  } = useAddressAutocomplete({
    initialValue: "",
    types: "(regions)",
    country: "us",
  });

  const handleStateSelect = async (suggestion: any) => {
    if (suggestion.placeId?.startsWith("zip-")) {
      // If it's a zip suggestion, skip for now (we want states)
      return;
    }
    setResolving(suggestion.placeId);
    const placeDetails = await getPlaceLatLng(suggestion.placeId);
    if (placeDetails?.stateLongName) {
      // Use stateLongName (e.g., "Ohio") for the license
      setFieldValue("state", placeDetails.stateLongName);
      setQuery(placeDetails.stateLongName);
      setSelectedAddress(placeDetails.stateLongName);
    }
    setIsFocused(false);
    setResolving(null);
  };

  if (!visible) return null;

  return (
    <View
      className={
        hide
          ? "hidden"
          : "absolute top-0 px-4 left-0 right-0 bottom-0 z-[70] items-center justify-end"
      }
    >
      <BlurView
        intensity={30}
        tint="dark"
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
      />
      <Pressable
        onPress={handleClose}
        className="absolute inset-0 bg-black/40"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{
          width: "100%",
          alignItems: "center",
          justifyContent: "flex-end",
        }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <View
          style={{
            marginBottom: bottom + 20,
            marginHorizontal: 20,
          }}
          className="w-full max-w-[500px] rounded-[40px] relative bg-white px-8 max-h-[90%]"
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1 }}
            contentContainerClassName="py-8"
          >
            <CustomText className="text-gray-900 font-bold mb-2" size={24}>
              Add real estate agent license
            </CustomText>
            <CustomText className="text-gray-500 mb-8 leading-5" size={14}>
              New licenses will be sent to Homello for verification before
              displaying on your profile.
            </CustomText>

            {/* State Field */}
            <View className="mb-6">
              <CustomText className="text-gray-900 font-bold mb-2" size={16}>
                State *
              </CustomText>
              <View className="border border-black/10 rounded-[20px] h-[56px] bg-white flex-row items-center px-4">
                <TextInput
                  placeholder="Search for a state (e.g., Ohio)"
                  value={query}
                  onChangeText={handleQueryChange}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => {
                    // Delay hiding suggestions to allow for press
                    setTimeout(() => setIsFocused(false), 200);
                  }}
                  className="flex-1"
                  style={{ fontSize: 14 }}
                  placeholderTextColor="#6B7280"
                />
                {resolving && (
                  <ActivityIndicator size="small" color="#000000" />
                )}
              </View>

              {isFocused && query.trim().length > 0 && (
                <View className="mt-3 rounded-[20px] border border-black/10 bg-white overflow-hidden">
                  {suggestions.map((s, idx) => (
                    <Pressable
                      key={s.placeId || s.description}
                      onPress={() => handleStateSelect(s)}
                      className={`px-4 py-3 flex-row items-center ${idx > 0 ? "border-t border-[#E4E9F2]" : ""}`}
                    >
                      <MapPinIcon
                        size={20}
                        color={
                          selectedAddress === s.description ? "#0047FF" : "#000000"
                        }
                      />
                      <CustomText
                        size={14}
                        className={`ml-2 flex-1 tracking-tight ${
                          selectedAddress === s.description
                            ? "text-primary"
                            : "text-black"
                        }`}
                      >
                        {s.description}
                      </CustomText>
                      <ChevronRight size={20} color="#000000" />
                    </Pressable>
                  ))}
                </View>
              )}

              {touched.state && errors.state && (
                <CustomText className="text-red-500 mt-1" size={12}>
                  {errors.state}
                </CustomText>
              )}
            </View>

            {/* License Number Field */}
            <View className="mb-6">
              <CustomInput
                label="License Number"
                placeholder="Enter license number"
                value={values.licenseNumber}
                onChangeText={(val) => setFieldValue("licenseNumber", val)}
                onBlur={handleBlur("licenseNumber")}
                error={touched.licenseNumber ? errors.licenseNumber : undefined}
                showStar
                hideIcon
              />
            </View>

            {/* Expiration Date Field */}
            <View className="mb-10">
              <CustomDateInput
                label="Expiration Date"
                placeholder="YYYY-MM-DD"
                value={values.expirationDate}
                onChangeText={(val) => setFieldValue("expirationDate", val)}
                onBlur={() => setFieldValue("expirationDate", values.expirationDate, true)}
                error={
                  touched.expirationDate ? errors.expirationDate : undefined
                }
                showStar
                onOpen={() => {
                  setHide(true);
                }}
                onClose={() => {
                  setHide(false);
                }}
              />
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-4">
              <Pressable
                onPress={handleClose}
                className="flex-1 h-[60px] bg-gray-100 rounded-[20px] items-center justify-center active:opacity-70"
              >
                <CustomText className="text-gray-900 font-bold" size="md">
                  Cancel
                </CustomText>
              </Pressable>
              <Pressable
                onPress={() => handleSubmit()}
                disabled={addLicenseMutation.isPending}
                className="flex-1 h-[60px] bg-primary rounded-[20px] items-center justify-center active:opacity-70 disabled:opacity-50"
              >
                {addLicenseMutation.isPending ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <CustomText className="text-white font-bold" size="md">
                    Save
                  </CustomText>
                )}
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AddLicenseModal;
