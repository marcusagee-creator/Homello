import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useSegments, type Href } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { ChevronRight, X } from "lucide-react-native";
import useInsets from "@/hooks/useInsets";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import CustomDateInput from "@/components/input/CustomDateInput";
import BackIcon from "@/assets/icons/BackIcon";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import client from "@/lib/ApolloClient";
import {
  updateProfessionalDetailsMutation,
  userProfessionalDetailsQuery,
} from "@/lib/graphql/professionalMutations";
import { Role } from "@/lib/graphql/graphql.schema";
import { useAuthStore } from "@/store/useAuthStore";
import { getOnboardingNext, getOnboardingPrev } from "@/utils/onboarding";
import { getPrimaryRole } from "@/utils/permissions/auth-abac";
import { useAddressAutocomplete } from "@/hooks/useAddressAutocomplete";
import { getPlaceLatLng } from "@/utils/func/google-map";
import {
  PROFESSIONAL_ROLE_COPY,
  PROFESSIONAL_SPECIALTIES,
  getProfessionalLicenses,
  toLicenseInputs,
  toServiceAreaInputs,
  type ProfessionalAccountRole,
} from "@/utils/professional-application";

type Props = {
  mode?: "onboarding" | "standalone";
};

type ProfessionalDetailsFormValues = {
  brokerageOrCompany: string;
  yearsOfExperience: string;
  licenseNumber: string;
  state: string;
  expiration: string;
};

const schema = Yup.object().shape({
  brokerageOrCompany: Yup.string().required("Company or brokerage is required"),
  licenseNumber: Yup.string().required("License number is required"),
  state: Yup.string().required("License state is required"),
  expiration: Yup.string().required("Expiration date is required"),
});

const ProfessionalDetailsScreen = ({ mode = "onboarding" }: Props) => {
  const { top, bottom } = useInsets();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);
  const role = (getPrimaryRole(user?.roles) || Role.Agent) as ProfessionalAccountRole;
  const copy = PROFESSIONAL_ROLE_COPY[role] || PROFESSIONAL_ROLE_COPY[Role.Agent];
  const specialties = PROFESSIONAL_SPECIALTIES[role] || [];

  const { data: existing } = useQuery({
    queryKey: ["user-professional-details"],
    queryFn: async () => {
      const result: any = await client.query({
        query: userProfessionalDetailsQuery,
        fetchPolicy: "network-only",
      });
      return result.data?.userProfessionalDetails?.[0] || {};
    },
  });

  const existingLicense = getProfessionalLicenses(existing)[0];
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>(
    existing?.specialties || [],
  );
  const [serviceAreas, setServiceAreas] = useState<any[]>(
    existing?.serviceAreaLocation || [],
  );

  const {
    query,
    handleQueryChange,
    isFocused,
    setIsFocused,
    suggestions,
    resolving,
    setResolving,
    setQuery,
  } = useAddressAutocomplete({
    initialValue: "",
    types: "(cities)",
  });

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const result: any = await client.mutate({
        mutation: updateProfessionalDetailsMutation,
        variables: {
          input: {
            professionalType: role,
            businessName: values.brokerageOrCompany,
            brokerageOrCompany: values.brokerageOrCompany,
            yearsOfExperience: values.yearsOfExperience
              ? Number(values.yearsOfExperience)
              : undefined,
            specialties: selectedSpecialties,
            licenses: [
              {
                type: role,
                state: values.state,
                licenseNumber: values.licenseNumber,
                expiration: values.expiration,
              },
            ],
            realEstateLicenseIds: [
              {
                type: role,
                state: values.state,
                licenseNumber: values.licenseNumber,
                expiration: values.expiration,
              },
            ],
            mlsIds: toLicenseInputs(existing?.mlsIds),
            serviceAreaLocation: toServiceAreaInputs(serviceAreas ?? []),
          },
        },
      });
      if (result.errors) throw new Error(result.errors[0].message);
      return result.data.updateProfessionalDetails;
    },
    onSuccess: (data) => {
      updateUserStore({
        userDetails: {
          ...user?.userDetails,
          professionalDetails: data.professionalDetails,
        },
      });
      if (mode === "standalone") {
        router.push("/professional-account/verification");
        return;
      }
      const next = getOnboardingNext(role, currentPath);
      if (next) router.replace(next as unknown as Href);
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Could not save details",
        text2: error.message || "Please try again.",
      });
    },
  });

  const formik = useFormik<ProfessionalDetailsFormValues>({
    enableReinitialize: true,
    initialValues: {
      brokerageOrCompany:
        existing?.brokerageOrCompany || existing?.businessName || "",
      yearsOfExperience: existing?.yearsOfExperience
        ? String(existing.yearsOfExperience)
        : "",
      licenseNumber: existingLicense?.licenseNumber || "",
      state: existingLicense?.state || "",
      expiration: existingLicense?.expiration || "",
    },
    validationSchema: schema,
    onSubmit: (values) => {
      if (serviceAreas.length === 0) {
        Toast.show({
          type: "error",
          text1: "Service area required",
          text2: "Add at least one city or area you serve.",
        });
        return;
      }
      mutation.mutate(values);
    },
  });

  const handleAddArea = async (suggestion: any) => {
    setResolving(suggestion.placeId);
    const details = await getPlaceLatLng(suggestion.placeId);
    const area = {
      placeId: suggestion.placeId,
      address: suggestion.description,
      city: details?.city || suggestion.description,
      state: details?.stateLongName || details?.state || "",
      lat: details?.lat || 0,
      lng: details?.lng || 0,
    };
    setServiceAreas((prev) =>
      prev.some((item) => item.placeId === area.placeId) ? prev : [...prev, area],
    );
    setQuery("");
    setIsFocused(false);
    setResolving(null);
  };

  const handleBack = () => {
    if (mode === "standalone") {
      router.back();
      return;
    }
    const prev = getOnboardingPrev(role, currentPath);
    if (prev) router.replace(prev as unknown as Href);
    else router.back();
  };

  const toggleSpecialty = (item: string) => {
    setSelectedSpecialties((prev) =>
      prev.includes(item) ? prev.filter((value) => value !== item) : [...prev, item],
    );
  };

  useEffect(() => {
    if (existing?.specialties) setSelectedSpecialties(existing.specialties);
    if (existing?.serviceAreaLocation) {
      setServiceAreas(existing.serviceAreaLocation);
    }
  }, [existing]);

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: top + 10 }}>
      <StatusBar style="dark" />
      <View className="px-5 flex-row items-center mb-4">
        <Pressable
          onPress={handleBack}
          className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
        >
          <BackIcon />
        </Pressable>
        <CustomText size={14} className="ml-3 tracking-tight">
          {mode === "onboarding" ? "Step 6 of 8" : "Professional credentials"}
        </CustomText>
      </View>

      <ScrollView
        className="flex-1 px-5"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottom + 24 }}
      >
        <CustomText size={26} className="font-bold tracking-tight">
          Professional details
        </CustomText>
        <CustomText size={14} className="text-black/60 mt-2">
          These credentials are reviewed before they appear on your public
          profile.
        </CustomText>

        <View className="mt-6">
          <CustomInput
            label={copy.companyLabel}
            placeholder={`Enter your ${copy.companyLabel.toLowerCase()}`}
            value={formik.values.brokerageOrCompany}
            onChangeText={(val) => formik.setFieldValue("brokerageOrCompany", val)}
            onBlur={formik.handleBlur("brokerageOrCompany")}
            error={
              formik.touched.brokerageOrCompany
                ? formik.errors.brokerageOrCompany
                : undefined
            }
            showStar
            hideIcon
          />
        </View>

        <View className="mt-4">
          <CustomInput
            label="Years of experience"
            placeholder="e.g. 8"
            keyboardType="number-pad"
            value={formik.values.yearsOfExperience}
            onChangeText={(val) => formik.setFieldValue("yearsOfExperience", val)}
            hideIcon
          />
        </View>

        <CustomText className="mt-6 mb-2 font-semibold" size={14}>
          {copy.licenseLabel} *
        </CustomText>
        <CustomInput
          label="License number"
          placeholder="Enter license or NMLS number"
          value={formik.values.licenseNumber}
          onChangeText={(val) => formik.setFieldValue("licenseNumber", val)}
          error={formik.touched.licenseNumber ? formik.errors.licenseNumber : undefined}
          showStar
          hideIcon
        />
        <View className="mt-4">
          <CustomInput
            label="State"
            placeholder="e.g. California"
            value={formik.values.state}
            onChangeText={(val) => formik.setFieldValue("state", val)}
            error={formik.touched.state ? formik.errors.state : undefined}
            showStar
            hideIcon
          />
        </View>
        <View className="mt-4">
          <CustomDateInput
            label="Expiration date"
            placeholder="YYYY-MM-DD"
            value={formik.values.expiration}
            onChangeText={(val) => formik.setFieldValue("expiration", val)}
            error={formik.touched.expiration ? formik.errors.expiration : undefined}
            showStar
          />
        </View>

        <CustomText className="mt-6 mb-2 font-semibold" size={14}>
          Specialties
        </CustomText>
        <View className="flex-row flex-wrap gap-2">
          {specialties.map((item) => {
            const selected = selectedSpecialties.includes(item);
            return (
              <Pressable
                key={item}
                onPress={() => toggleSpecialty(item)}
                className={`px-3 py-2 rounded-full border ${
                  selected ? "bg-primary/10 border-primary" : "border-black/10"
                }`}
              >
                <CustomText
                  size={12}
                  className={selected ? "text-primary font-semibold" : "text-black/70"}
                >
                  {item}
                </CustomText>
              </Pressable>
            );
          })}
        </View>

        <CustomText className="mt-6 mb-2 font-semibold" size={14}>
          Service areas *
        </CustomText>
        <View className="border border-black/10 rounded-[20px] h-[56px] bg-white flex-row items-center px-4">
          <TextInput
            placeholder="Search a city you serve"
            value={query}
            onChangeText={handleQueryChange}
            onFocus={() => setIsFocused(true)}
            className="flex-1"
            placeholderTextColor="#6B7280"
          />
          {resolving && <ActivityIndicator size="small" color="#0039FF" />}
        </View>
        {isFocused && query.trim().length > 0 && (
          <View className="mt-3 rounded-[20px] border border-black/10 bg-white overflow-hidden">
            {suggestions.map((s, idx) => (
              <Pressable
                key={s.placeId || s.description}
                onPress={() => handleAddArea(s)}
                className={`px-4 py-3 flex-row items-center ${idx > 0 ? "border-t border-[#E4E9F2]" : ""}`}
              >
                <MapPinIcon size={20} color="#000000" />
                <CustomText size={14} className="ml-2 flex-1">
                  {s.description}
                </CustomText>
                <ChevronRight size={20} color="#000000" />
              </Pressable>
            ))}
          </View>
        )}
        <View className="flex-row flex-wrap gap-2 mt-3">
          {serviceAreas.map((area) => (
            <View
              key={area.placeId || area.address}
              className="bg-[#EEF1F6] px-3 py-2 rounded-full flex-row items-center gap-2"
            >
              <CustomText size={12}>{area.address}</CustomText>
              <Pressable
                onPress={() =>
                  setServiceAreas((prev) =>
                    prev.filter((item) => item.placeId !== area.placeId),
                  )
                }
              >
                <X size={14} color="#111827" />
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      <View className="px-5" style={{ paddingBottom: bottom + 16 }}>
        <CustomButton
          label="Save and continue"
          onPress={() => formik.handleSubmit()}
          loading={mutation.isPending}
        />
      </View>
    </View>
  );
};

export default ProfessionalDetailsScreen;
