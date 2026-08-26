import React, { useState } from "react";
import { View, ScrollView, Pressable, Image } from "react-native";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomInput from "@/components/input/CustomInput";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { addPaymentMethodMutation } from "@/lib/graphql/settingsMutations";
import { settingsService } from "@/lib/services/settingsService";
import { UserDetails } from "@/lib/graphql/graphql.schema";
import Toast from "react-native-toast-message";
import { useAuthStore } from "@/store/useAuthStore";
import QrScanLineIcon from "@/assets/icons/QrScanLineIcon";
import { ActivityIndicator } from "react-native";

const CARD_TYPES = [
  { id: "visa", image: require("@/assets/images/Visa_Logo1.png") },
  { id: "mastercard", image: require("@/assets/images/MasterCard_Logo1.png") },
  { id: "paypal", image: require("@/assets/images/logos_paypal.png") },
];

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name on card is required"),
  cardNumber: Yup.string()
    .required("Card number is required")
    .test("is-16-digits", "Card number must be 16 digits", (value) => {
      if (!value) return false;
      return value.replace(/\s/g, "").length === 16;
    }),
  expiryDate: Yup.string()
    .required("Expiry date is required")
    .matches(
      /^(0[1-9]|1[0-2])\/?([0-9]{2})$/,
      "Expiry date must be in MM/YY format",
    ),
  cvv: Yup.string()
    .required("CVV is required")
    .matches(/^[0-9]{3,4}$/, "CVV must be 3 or 4 digits"),
  zipCode: Yup.string()
    .required("ZIP/Postal code is required")
    .matches(/^[0-9]{5}$/, "ZIP code must be 5 digits"),
});

export default function PaymentMethodScreen() {
  const { top, bottom } = useInsets();
  const [selectedCardType, setSelectedCardType] = useState("visa");
  const [isAddingNew, setIsAddingNew] = useState(false);
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuthStore();

  const { data: fetchedMethods, isLoading: isFetching } = useQuery({
    queryKey: ["user-payment-methods"],
    queryFn: async () => {
      const response = await settingsService.getUserPaymentMethods();
      return response.data || [];
    },
  });

  const paymentMethods = fetchedMethods || user?.userDetails?.paymentMethods || [];
  const showList = paymentMethods.length > 0 && !isAddingNew;

  const { mutate: addPaymentMethod, isPending: loading } = useMutation({
    mutationFn: async (input: any) => {
      const result: any = await client.mutate({
        mutation: addPaymentMethodMutation,
        variables: { input },
      });

      if (result.errors) {
        throw new Error(result.errors[0].message);
      }

      return result.data.addPaymentMethod;
    },
    onSuccess: (updatedDetails: UserDetails) => {
      if (user) {
        updateUser({
          userDetails: {
            ...user.userDetails,
            ...updatedDetails,
          } as any,
        });
      }
      queryClient.invalidateQueries({ queryKey: ["user-payment-methods"] });
      Toast.show({
        type: "success",
        text1: "Payment method added",
        text2: "Your new payment method has been successfully added.",
      });
      setIsAddingNew(false);
    },
    onError: (error: any) => {
      console.log("Error adding payment method:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "An unexpected error occurred.",
      });
    },
  });

  const {
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    touched,
    errors,
    setFieldValue,
    resetForm,
  } = useFormik({
    initialValues: {
      name: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      zipCode: "",
    },
    validationSchema,
    onSubmit: (values) => {
      addPaymentMethod({
        name: values.name,
        cardNumber: values.cardNumber.replace(/\s/g, ""),
        expiryDate: values.expiryDate,
        CVV: values.cvv,
        cardType: selectedCardType,
        zipCode: values.zipCode,
      });
    },
  });

  const toggleAddNew = () => {
    if (!isAddingNew) {
      resetForm();
    }
    setIsAddingNew(!isAddingNew);
  };

  const handleCardNumberChange = (text: string) => {
    // Remove all non-numeric characters
    const cleaned = text.replace(/[^0-9]/g, "");

    let formatted = "";
    for (let i = 0; i < cleaned.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += "  ";
      }
      formatted += cleaned[i];
    }

    setFieldValue("cardNumber", formatted.slice(0, 22));
  };

  const handleExpiryDateChange = (text: string) => {
    // Remove all non-numeric characters
    const cleaned = text.replace(/[^0-9]/g, "");

    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    } else {
      formatted = cleaned;
    }

    setFieldValue("expiryDate", formatted);
  };

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 bg-white border-b border-gray-100">
        <Pressable
          onPress={() => {
            if (isAddingNew && paymentMethods.length > 0) {
              toggleAddNew();
            } else {
              router.back();
            }
          }}
          className="w-10 h-10 items-center justify-center rounded-full border border-gray-200 active:bg-gray-50"
        >
          <ChevronLeft size={20} color="#111827" />
        </Pressable>
        <CustomText size="xl" className="text-gray-900 font-bold ml-4">
          {showList ? "Payment Methods" : "Add Payment Method"}
        </CustomText>
      </View>

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {isFetching && paymentMethods.length === 0 ? (
          <View className="flex-1 items-center justify-center mt-20">
            <ActivityIndicator size="large" color="#0039FF" />
          </View>
        ) : showList ? (
          <View className="mt-6 gap-6">
            {paymentMethods.map((method, index) => (
              <Pressable
                key={index}
                className="flex-row items-center justify-between py-2"
              >
                <View className="flex-row items-center">
                  <View className="w-12 h-12 rounded-full bg-gray-50 items-center justify-center border border-gray-100">
                    <Image
                      source={
                        CARD_TYPES.find(
                          (t) => t.id === method?.cardType?.toLowerCase(),
                        )?.image || CARD_TYPES[0].image
                      }
                      style={{ width: 30, height: 20 }}
                      resizeMode="contain"
                    />
                  </View>
                  <View className="ml-4">
                    <CustomText className="text-gray-900 font-bold capitalize">
                      {method?.cardType || "Card"}
                    </CustomText>
                    <CustomText className="text-primary mt-0.5">
                      **** {method?.cardNumber?.slice(-4) || "****"}
                    </CustomText>
                  </View>
                </View>
                <ChevronRight size={20} color="#8E9BAE" />
              </Pressable>
            ))}
          </View>
        ) : (
          <>
            {/* Card Types Selection */}
            <View className="flex-row justify-between mt-6">
              {CARD_TYPES.map((type) => (
                <Pressable
                  key={type.id}
                  onPress={() => setSelectedCardType(type.id)}
                  className={`w-[30%] shadow-[0px_5px_15px_rgba(0,0,0,0.05)]  h-16 rounded-2xl border items-center justify-center bg-white ${selectedCardType === type.id
                      ? "border-primary"
                      : "border-black/10"
                    }`}
                >
                  <Image
                    source={type.image}
                    style={{ width: 50, height: 30 }}
                    resizeMode="contain"
                  />
                </Pressable>
              ))}
            </View>

            {/* Scan Card */}
            <Pressable className="flex-row items-center mt-8 mb-6">
              <QrScanLineIcon size={20} color="#0039FF" />
              <CustomText className="ml-2 text-primary font-semibold">
                Scan Card
              </CustomText>
            </Pressable>

            {/* Form Fields */}
            <View className="gap-6">
              <CustomInput
                label="Name On Card"
                placeholder="NAME"
                value={values.name}
                onChangeText={handleChange("name")}
                onBlur={handleBlur("name")}
                error={
                  touched.name && errors.name
                    ? (errors.name as string)
                    : undefined
                }
                hideIcon
                autoCapitalize="characters"
              />

              <CustomInput
                label="Card Number"
                placeholder="XXXX  XXXX  XXXX  XXXX"
                value={values.cardNumber}
                onChangeText={handleCardNumberChange}
                onBlur={handleBlur("cardNumber")}
                error={
                  touched.cardNumber && errors.cardNumber
                    ? (errors.cardNumber as string)
                    : undefined
                }
                keyboardType="numeric"
                hideIcon
                maxLength={22}
              />

              <View className="flex-row gap-4">
                <View className="flex-1">
                  <CustomInput
                    label="Expiry Date"
                    placeholder="MM/YY"
                    value={values.expiryDate}
                    onChangeText={handleExpiryDateChange}
                    onBlur={handleBlur("expiryDate")}
                    error={
                      touched.expiryDate && errors.expiryDate
                        ? (errors.expiryDate as string)
                        : undefined
                    }
                    keyboardType="numeric"
                    hideIcon
                    maxLength={5}
                  />
                </View>
                <View className="flex-1">
                  <CustomInput
                    label="Security Code"
                    placeholder="CVV"
                    value={values.cvv}
                    onChangeText={handleChange("cvv")}
                    onBlur={handleBlur("cvv")}
                    error={
                      touched.cvv && errors.cvv
                        ? (errors.cvv as string)
                        : undefined
                    }
                    keyboardType="numeric"
                    secureTextEntry
                    hideIcon
                  />
                </View>
              </View>

              <CustomInput
                label="ZIP/Postal Code"
                placeholder="XXXXX"
                value={values.zipCode}
                onChangeText={handleChange("zipCode")}
                onBlur={handleBlur("zipCode")}
                error={
                  touched.zipCode && errors.zipCode
                    ? (errors.zipCode as string)
                    : undefined
                }
                keyboardType="numeric"
                hideIcon
                maxLength={5}
              />
            </View>
          </>
        )}
      </ScrollView>

      {/* Footer Button */}
      <View
        style={{ paddingBottom: Math.max(bottom, 20) }}
        className="px-5 pt-4 bg-white border-t border-black/10"
      >
        <CustomButton
          loading={loading}
          onPress={() => {
            if (showList) {
              toggleAddNew();
            } else {
              handleSubmit();
            }
          }}
        >
          <View className="flex-row items-center justify-center">
            {showList && <Plus size={20} color="white" className="mr-2" />}
            <CustomText className="text-white font-semibold text-lg">
              {showList ? "Add Payment Method" : "Add Card"}
            </CustomText>
          </View>
        </CustomButton>
      </View>
    </View>
  );
}
