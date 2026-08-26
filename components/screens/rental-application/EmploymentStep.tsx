import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import RentalApplicationScaffold from "./RentalApplicationScaffold";
import CustomInput from "@/components/input/CustomInput";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";
import CustomDropDownList from "@/components/input/CustomDropDownList";
import CustomText from "@/components/text/CustomText";
import { useRentalApplicationStore } from "@/store/useRentalApplicationStore";
import { toast } from "@/utils/toast";

const EMPLOYMENT_OPTIONS = [
  { label: "Self employed", value: "Self employed" },
  { label: "Employee", value: "Employee" },
  { label: "Unemployed", value: "Unemployed" },
  { label: "Other", value: "Other" },
];

const EmploymentSchema = Yup.object().shape({
  employmentStatus: Yup.string().required("Employment status is required"),
  businessName: Yup.string().when("employmentStatus", {
    is: "Self employed",
    then: (schema) => schema.required("Business name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  registrationNumber: Yup.string().when("employmentStatus", {
    is: "Self employed",
    then: (schema) => schema.required("Registration number is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  annualIncome: Yup.string().when("employmentStatus", {
    is: "Self employed",
    then: (schema) => schema.required("Annual income is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  employerName: Yup.string().when("employmentStatus", {
    is: "Employee",
    then: (schema) => schema.required("Employer name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  jobTitle: Yup.string().when("employmentStatus", {
    is: "Employee",
    then: (schema) => schema.required("Job title is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  monthlyIncome: Yup.string().when("employmentStatus", {
    is: "Employee",
    then: (schema) => schema.required("Monthly income is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  employmentLength: Yup.string().when("employmentStatus", {
    is: "Employee",
    then: (schema) => schema.required("Employment length is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
});

export default function EmploymentStep() {
  const {
    employmentStatus,
    businessName,
    registrationNumber,
    annualIncome,
    employerName,
    jobTitle,
    monthlyIncome,
    employmentLength,
    setEmploymentInfo,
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
      employmentStatus: employmentStatus || null,
      businessName: businessName || "",
      registrationNumber: registrationNumber || "",
      annualIncome: annualIncome || "",
      employerName: employerName || "",
      jobTitle: jobTitle || "",
      monthlyIncome: monthlyIncome || "",
      employmentLength: employmentLength || "",
    },
    enableReinitialize: true,
    validationSchema: EmploymentSchema,
    onSubmit: (values) => {
      setEmploymentInfo(values as any);
      router.push("/rental-application/rental-history");
    },
  });

  return (
    <RentalApplicationScaffold
      onNext={handleSubmit}
      onSaveLater={() => {
        setEmploymentInfo(values as any);
        toast.success("Progress saved");
        router.back();
      }}
    >
      <View className="gap-6">
        <View>
          <CustomText className="text-black font-semibold mb-3">
            Employment Status
          </CustomText>
          <CustomDropDownList
            options={EMPLOYMENT_OPTIONS}
            value={values.employmentStatus}
            onSelect={(v) => setFieldValue("employmentStatus", v)}
            placeholder="Select your employment status"
          />
          {touched.employmentStatus && errors.employmentStatus && (
            <CustomText className="text-red-500 mt-1" size={12}>
              {errors.employmentStatus}
            </CustomText>
          )}
        </View>

        {values.employmentStatus === "Self employed" && (
          <View className="gap-4">
            <CustomInput
              label="Business Name"
              placeholder="Enter your business name"
              value={values.businessName}
              onChangeText={handleChange("businessName")}
              onBlur={handleBlur("businessName")}
              error={touched.businessName ? errors.businessName : undefined}
              hideIcon
            />
            <CustomInput
              label="Registration number"
              placeholder="BN***22"
              value={values.registrationNumber}
              onChangeText={handleChange("registrationNumber")}
              onBlur={handleBlur("registrationNumber")}
              error={
                touched.registrationNumber
                  ? errors.registrationNumber
                  : undefined
              }
              hideIcon
            />
            <CustomCurrencyInput
              showHeadingLabel={true}
              label="Annual Income"
              placeholderNumber="0"
              value={values.annualIncome}
              onChangeValue={(val) => setFieldValue("annualIncome", val)}
              error={touched.annualIncome ? errors.annualIncome : undefined}
            />
          </View>
        )}

        {values.employmentStatus === "Employee" && (
          <View className="gap-4">
            <CustomInput
              label="Employer Name"
              placeholder="Enter your employer name"
              value={values.employerName}
              onChangeText={handleChange("employerName")}
              onBlur={handleBlur("employerName")}
              error={touched.employerName ? errors.employerName : undefined}
              hideIcon
            />
            <CustomInput
              label="Job Title"
              placeholder="e.g. Project Manager"
              value={values.jobTitle}
              onChangeText={handleChange("jobTitle")}
              onBlur={handleBlur("jobTitle")}
              error={touched.jobTitle ? errors.jobTitle : undefined}
              hideIcon
            />
            <CustomCurrencyInput
              label="Monthly income"
              placeholderNumber="0"
              value={values.monthlyIncome}
              onChangeValue={(val) => setFieldValue("monthlyIncome", val)}
              error={touched.monthlyIncome ? errors.monthlyIncome : undefined}
            />
            <CustomInput
              label="Employment Length"
              placeholder="5 years"
              value={values.employmentLength}
              onChangeText={handleChange("employmentLength")}
              onBlur={handleBlur("employmentLength")}
              error={
                touched.employmentLength ? errors.employmentLength : undefined
              }
              hideIcon
            />
          </View>
        )}
      </View>
    </RentalApplicationScaffold>
  );
}
