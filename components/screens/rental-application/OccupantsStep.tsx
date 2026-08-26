import React from "react";
import { View, Pressable } from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useFormik } from "formik";
import * as Yup from "yup";
import RentalApplicationScaffold from "./RentalApplicationScaffold";
import CustomInput from "@/components/input/CustomInput";
import CustomDropDownList from "@/components/input/CustomDropDownList";
import CustomText from "@/components/text/CustomText";
import { useRentalApplicationStore } from "@/store/useRentalApplicationStore";
import { toast } from "@/utils/toast";
import { Plus } from "lucide-react-native";

const YES_NO_OPTIONS = [
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const OccupantsSchema = Yup.object().shape({
  numberOfOccupants: Yup.string()
    .matches(/^\d+$/, "Must be a number")
    .required("Number of occupants is required"),
  hasPet: Yup.string().required("Please select if you have a pet"),
});

export default function OccupantsStep() {
  const {
    numberOfOccupants,
    hasPet,
    bankStatement,
    proofOfIncome,
    setOccupantsInfo,
  } = useRentalApplicationStore();

  const formik = useFormik({
    initialValues: {
      numberOfOccupants: numberOfOccupants || "1",
      hasPet: hasPet !== null ? String(hasPet) : "",
    },
    enableReinitialize: true,
    validationSchema: OccupantsSchema,
    onSubmit: (values) => {
      if (!bankStatement) {
        toast.error("Please upload your bank statement");
        return;
      }
      if (!proofOfIncome) {
        toast.error("Please upload your proof of income");
        return;
      }
      setOccupantsInfo({
        ...values,
        hasPet: values.hasPet === "true",
      });
      router.push("/rental-application/review");
    },
  });

  const pickFile = async (type: "bankStatement" | "proofOfIncome") => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });

    if (!result.canceled && result.assets[0]) {
      setOccupantsInfo({
        [type]: {
          uri: result.assets[0].uri,
          name: result.assets[0].fileName || `${type}.jpg`,
        },
      });
    }
  };

  return (
    <RentalApplicationScaffold
      onNext={formik.handleSubmit}
      onSaveLater={() => {
        setOccupantsInfo({
          ...formik.values,
          hasPet: formik.values.hasPet === "true",
        });
        toast.success("Progress saved");
        router.back();
      }}
      nextLabel="Review & Submit"
    >
      <View className="gap-6">
        <CustomInput
          label="Number of Occupants"
          placeholder="3"
          keyboardType="numeric"
          value={formik.values.numberOfOccupants}
          onChangeText={formik.handleChange("numberOfOccupants")}
          onBlur={formik.handleBlur("numberOfOccupants")}
          error={
            formik.touched.numberOfOccupants
              ? formik.errors.numberOfOccupants
              : undefined
          }
          hideIcon
        />

        <View>
          <CustomText className="text-black font-semibold mb-3">
            Do you have a pet?
          </CustomText>
          <CustomDropDownList
            options={YES_NO_OPTIONS}
            value={formik.values.hasPet}
            onSelect={(v) => formik.setFieldValue("hasPet", v)}
            placeholder="Select"
          />
          {formik.touched.hasPet && formik.errors.hasPet && (
            <CustomText className="text-red-500 mt-1" size={12}>
              {formik.errors.hasPet}
            </CustomText>
          )}
        </View>

        <View>
          <CustomText className="text-black font-semibold mb-3">
            Upload Bank Statement
          </CustomText>
          <Pressable
            onPress={() => pickFile("bankStatement")}
            className="w-full h-[100px] border border-dashed border-[#0039FF66] bg-[#F3F5FF] rounded-[28px] overflow-hidden justify-center"
          >
            {bankStatement ? (
              <CustomText className="px-6 text-primary font-semibold">
                {bankStatement.name || "Bank Statement Uploaded"}
              </CustomText>
            ) : (
              <View className="px-5 flex-row items-center gap-2 active:opacity-90">
                <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                  <Plus size={16} color="#FFFFFF" />
                </View>
                <CustomText
                  className="text-primary font-bold tracking-tight"
                  size={14}
                >
                  Drag or Select files
                </CustomText>
              </View>
            )}
          </Pressable>
        </View>

        <View>
          <CustomText className="text-black font-semibold mb-3">
            Upload proof of income
          </CustomText>
          <Pressable
            onPress={() => pickFile("proofOfIncome")}
            className="w-full h-[100px] border border-dashed border-[#0039FF66] bg-[#F3F5FF] rounded-[28px] overflow-hidden justify-center"
          >
            {proofOfIncome ? (
              <CustomText className="px-6 text-primary font-semibold">
                {proofOfIncome.name || "Proof of Income Uploaded"}
              </CustomText>
            ) : (
              <View className="px-5 flex-row items-center gap-2 active:opacity-90">
                <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                  <Plus size={16} color="#FFFFFF" />
                </View>
                <CustomText
                  className="text-primary font-bold tracking-tight"
                  size={14}
                >
                  Drag or Select files
                </CustomText>
              </View>
            )}
          </Pressable>
        </View>
      </View>
    </RentalApplicationScaffold>
  );
}
