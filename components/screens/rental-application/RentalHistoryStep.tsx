import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import RentalApplicationScaffold from "./RentalApplicationScaffold";
import CustomInput from "@/components/input/CustomInput";
import CustomText from "@/components/text/CustomText";
import { useRentalApplicationStore } from "@/store/useRentalApplicationStore";
import { toast } from "@/utils/toast";
import { ALLOWED_COUNTRIES, isValidPhoneNumber, stripNonDigits } from "@/utils/formatters";

const RentalHistorySchema = Yup.object().shape({
  currentAddress: Yup.string().required("Current address is required"),
  landlordName: Yup.string().required("Landlord name is required"),
  landlordPhone: Yup.string()
    .test("is-valid-phone", "Invalid phone number", (value) => {
      if (!value) return false;
      return ALLOWED_COUNTRIES.some((country) =>
        isValidPhoneNumber(value, country),
      );
    })
    .required("Landlord phone is required"),
  lengthOfStay: Yup.string().required("Length of stay is required"),
  reasonForLeaving: Yup.string().required("Reason for leaving is required"),
  previousAddress: Yup.string().notRequired(),
});

export default function RentalHistoryStep() {
  const {
    currentAddress,
    landlordName,
    landlordPhone,
    lengthOfStay,
    reasonForLeaving,
    previousAddresses,
    setRentalHistory,
  } = useRentalApplicationStore();

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldTouched,
  } = useFormik({
    initialValues: {
      currentAddress: currentAddress || "",
      landlordName: landlordName || "",
      landlordPhone: landlordPhone || "",
      lengthOfStay: lengthOfStay || "",
      reasonForLeaving: reasonForLeaving || "",
      previousAddress: previousAddresses[0]?.address || "",
    },
    enableReinitialize: true,
    validationSchema: RentalHistorySchema,
    onSubmit: (values) => {
      const { previousAddress, ...rest } = values;
      setRentalHistory({
        ...rest,
        previousAddresses: previousAddress 
          ? [{ address: previousAddress, landlordName: "", landlordPhone: "", lengthOfStay: "", reasonOfLeaving: "" }] 
          : []
      } as any);
      router.push("/rental-application/occupants");
    },
  });

  return (
    <RentalApplicationScaffold
      onNext={handleSubmit}
      onSaveLater={() => {
        const { previousAddress, ...rest } = values;
        setRentalHistory({
          ...rest,
          previousAddresses: previousAddress 
            ? [{ address: previousAddress, landlordName: "", landlordPhone: "", lengthOfStay: "", reasonOfLeaving: "" }] 
            : []
        } as any);
        toast.success("Progress saved");
        router.back();
      }}
    >
      <View className="gap-4 pb-5">
        <CustomInput
          label="Current Address"
          placeholder="Enter current home address"
          value={values.currentAddress}
          onChangeText={handleChange("currentAddress")}
          onBlur={handleBlur("currentAddress")}
          error={touched.currentAddress ? errors.currentAddress : undefined}
          hideIcon
        />
        <CustomInput
          label="Landlord name"
          placeholder="Enter your current landlord name"
          value={values.landlordName}
          onChangeText={handleChange("landlordName")}
          onBlur={handleBlur("landlordName")}
          error={touched.landlordName ? errors.landlordName : undefined}
          hideIcon
        />
        <CustomInput
          label="Landlord Phone"
          placeholder="Enter landlord phone"
          value={values.landlordPhone}
          onChangeText={(t) => setFieldValue("landlordPhone", stripNonDigits(t))}
          onBlur={handleBlur("landlordPhone")}
          error={touched.landlordPhone ? errors.landlordPhone : undefined}
          hideIcon
        />
        <CustomInput
          label="Length of stay"
          placeholder="e.g. 2 years"
          value={values.lengthOfStay}
          onChangeText={handleChange("lengthOfStay")}
          onBlur={handleBlur("lengthOfStay")}
          error={touched.lengthOfStay ? errors.lengthOfStay : undefined}
          hideIcon
        />
        <CustomInput
          label="Reasons for leaving"
          placeholder="e.g. Relocating for work"
          value={values.reasonForLeaving}
          onChangeText={handleChange("reasonForLeaving")}
          onBlur={handleBlur("reasonForLeaving")}
          error={touched.reasonForLeaving ? errors.reasonForLeaving : undefined}
          hideIcon
        />

        <CustomInput
          label="Add another previous address (optional)"
          placeholder="Enter previous address"
          value={values.previousAddress}
          onChangeText={handleChange("previousAddress")}
          onBlur={handleBlur("previousAddress")}
          error={touched.previousAddress ? errors.previousAddress : undefined}
          hideIcon
        />
      </View>
    </RentalApplicationScaffold>
  );
}
