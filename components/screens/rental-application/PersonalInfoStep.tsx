import React, { useEffect } from "react";
import { View, Pressable, Image } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useFormik } from "formik";
import * as Yup from "yup";
import RentalApplicationScaffold from "./RentalApplicationScaffold";
import CustomInput from "@/components/input/CustomInput";
import CustomDateInput from "@/components/input/CustomDateInput";
import CustomText from "@/components/text/CustomText";
import { useRentalApplicationStore } from "@/store/useRentalApplicationStore";
import { useAuthStore } from "@/store/useAuthStore";
import { toast } from "@/utils/toast";
import { ALLOWED_COUNTRIES, isValidPhoneNumber } from "@/utils/formatters";
import { stripNonDigits } from "@/utils/formatters";
import { Plus } from "lucide-react-native";
import { cn } from "@/utils/cn";

const PersonalInfoSchema = Yup.object().shape({
  firstName: Yup.string().required("First name is required"),
  lastName: Yup.string().required("Last name is required"),
  phone: Yup.string()
    .test("is-valid-phone", "Invalid phone number", (value) => {
      if (!value) return false;
      return ALLOWED_COUNTRIES.some((country) =>
        isValidPhoneNumber(value, country),
      );
    })
    .required("Phone number is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  dob: Yup.string()
    .test("is-past-date", "DOB cannot be in the future", (value) => {
      if (!value) return false;
      return new Date(value) <= new Date();
    })
    .required("DOB is required"),
});

export default function PersonalInfoStep() {
  const params = useLocalSearchParams<{ id: string; isMls: string }>();
  const user = useAuthStore((s) => s.user);
  const {
    setPersonalInfo,
    setPropertyInfo,
    firstName,
    lastName,
    phone,
    email,
    dob,
    idFrontPage,
  } = useRentalApplicationStore();

  useEffect(() => {
    if (params.id) {
      setPropertyInfo(params.id as string, params.isMls === "true");
    }
  }, [params.id, params.isMls]);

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
      firstName: firstName || user?.firstName || "",
      lastName: lastName || user?.lastName || "",
      phone: phone || user?.phone || "",
      email: email || user?.email || "",
      dob: dob || "",
    },
    enableReinitialize: true,
    validationSchema: PersonalInfoSchema,
    onSubmit: (values) => {
      if (!idFrontPage) {
        toast.error("Please upload your ID front page");
        return;
      }
      setPersonalInfo(values);
      router.push("/rental-application/employment");
    },
  });

  const pickId = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });

    if (!result.canceled && result.assets[0]) {
      setPersonalInfo({
        idFrontPage: {
          uri: result.assets[0].uri,
          name: result.assets[0].fileName || "id_front.jpg",
        },
      });
    }
  };


  return (
    <RentalApplicationScaffold
      onNext={handleSubmit}
      onSaveLater={() => {
        setPersonalInfo(values);
        toast.success("Progress saved");
        router.back();
      }}
    >
      <View className="mb-6">
        <CustomText
          size={26}
          className="font-semibold tracking-tight text-black"
        >
          Wait! we want to learn more about you
        </CustomText>
        <CustomText size={12} className="text-[#53587A] tracking-tight mt-2">
          Kindly input your personal details below
        </CustomText>
      </View>

      <View className="gap-4">
        <CustomInput
          label="First name"
          placeholder="Enter your first name"
          value={values.firstName}
          onChangeText={handleChange("firstName")}
          onBlur={handleBlur("firstName")}
          error={touched.firstName ? errors.firstName : undefined}
          hideIcon
        />
        <CustomInput
          label="Last name"
          placeholder="Enter your last name"
          value={values.lastName}
          onChangeText={handleChange("lastName")}
          onBlur={handleBlur("lastName")}
          error={touched.lastName ? errors.lastName : undefined}
          hideIcon
        />
        <CustomInput
          label="Phone"
          placeholder="+9112343434"
          value={values.phone}
          onChangeText={(t) => setFieldValue("phone", stripNonDigits(t))}
          onBlur={handleBlur("phone")}
          error={touched.phone ? errors.phone : undefined}
          hideIcon
        />
        <CustomInput
          label="Email address"
          placeholder="Enter your email"
          value={values.email}
          onChangeText={handleChange("email")}
          onBlur={handleBlur("email")}
          error={touched.email ? errors.email : undefined}
          hideIcon
        />
        <CustomDateInput
          label="DOB"
          placeholder="YYYY-MM-DD"
          value={values.dob}
          onChangeText={handleChange("dob")}
          onBlur={() => setFieldTouched("dob", true)}
          hideIcon={true}
          maximumDate={new Date()}
          error={touched.dob ? errors.dob : undefined}
        />

        <View>
          <CustomText className="text-black font-semibold mb-3">
            Upload your ID front page
          </CustomText>
          <Pressable
            onPress={pickId}
            className={cn(
              "w-full h-[86px] border border-dashed border-[#0039FF66] bg-[#F3F5FF] rounded-[28px] overflow-hidden justify-center",
            )}
          >
            {idFrontPage ? (
              <Image
                source={{ uri: idFrontPage.uri }}
                className="w-full h-full"
                resizeMode="cover"
              />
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
