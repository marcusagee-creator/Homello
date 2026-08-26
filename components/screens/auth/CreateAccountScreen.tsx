import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, Pressable } from "react-native";
import * as WebBrowser from 'expo-web-browser';
import CustomText from "@/components/text/CustomText";
import CustomInput from "@/components/input/CustomInput";
import CustomButton from "@/components/button/CustomButton";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { signUpMutation, SignUpData } from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import { StatusBar } from "expo-status-bar";
import { useAuthStore } from "@/store";
import { useUser } from "@/contexts";
import { UserDetails, User } from "@/lib/graphql/graphql.schema";
import { APP_AUTH_DEFAULT_PATH } from "@/utils/config";
import {
  clearPendingReferringAgentId,
  resolveReferringAgentId,
} from "@/lib/invite/pendingReferrer";
import { claimDeferredInvite } from "@/lib/services/inviteDeferredService";

const CreateAccountSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "First name must be at least 2 characters")
    .required("First name is required"),
  lastName: Yup.string()
    .min(2, "Last name must be at least 2 characters")
    .required("Last name is required"),
  email: Yup.string()
    .email("Invalid email address")
    .required("Email address is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    // .matches(/[a-z]/, "Password must contain at least one lowercase letter")
    // .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    // .matches(/[0-9]/, "Password must contain at least one number")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), undefined], "Passwords must match")
    .required("Confirm password is required"),
});

type SignUpFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const CreateAccountScreen = () => {
  const { top } = useInsets();
  const { hp } = useScreenSize();
  const params = useLocalSearchParams<{ ref?: string }>();
  const paramReferrer =
    typeof params.ref === "string" ? params.ref : undefined;
  const [referringAgentId, setReferringAgentId] = useState<string | undefined>(
    paramReferrer,
  );
  const setAuth = useAuthStore((s) => s.setAuth);
  const setGuest = useAuthStore((s) => s.setGuest);
  const { setAllowRedirect } = useUser();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      // Prefer URL param, then deferred claim (token/IP), then AsyncStorage.
      const claimed = await claimDeferredInvite().catch(() => null);
      if (cancelled) return;

      const agentId = await resolveReferringAgentId(
        paramReferrer || claimed || undefined,
      );
      if (!cancelled && agentId) {
        setReferringAgentId(agentId);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [paramReferrer]);

  const mutation = useMutation<SignUpData, Error, SignUpFormValues>({
    mutationFn: async (values: SignUpFormValues) => {
      const resolvedReferrer = await resolveReferringAgentId(referringAgentId);
      const result: any = await client.mutate({
        mutation: signUpMutation,
        variables: {
          input: {
            email: values.email?.toLocaleLowerCase(),
            password: values.password,
            firstName: values.firstName,
            lastName: values.lastName,
            ...(resolvedReferrer ? { referringAgentId: resolvedReferrer } : {}),
          },
        },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }

      if (!result.data) {
        throw new Error("No data");
      }
      return result.data as SignUpData;
    },
    onSuccess: (data: SignUpData, variables: SignUpFormValues) => {
      console.log(data, "data");
      if (data?.signUp?.success) {
        void clearPendingReferringAgentId();
        const user = data?.signUp?.user;
        if (!user) {
          throw new Error("User data not returned from signup.");
        }

        const newUser: User = {
          ...user,
          userDetails: {
            ...(user.userDetails || {}),
            isEmailVerified: false,
            createdAt: user.userDetails?.createdAt
              ? new Date(user.userDetails.createdAt)
              : new Date(),
          } as UserDetails,
          createdAt: user.createdAt ? new Date(user.createdAt) : new Date(),
        };

        setAuth(null, newUser, true);
        router.navigate({
          pathname: "/(auth)/verify",
          params: { email: variables.email?.toLocaleLowerCase() },
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data?.signUp?.message || "Something went wrong",
        });
      }
      setTimeout(() => setAllowRedirect(false), 500);
    },
    onError: (error: any) => {
      console.log(error, "error");

      
      setAllowRedirect(false);

      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Something went wrong",
      });
    },
  });

  const { handleChange, handleBlur, handleSubmit, values, errors, touched } =
    useFormik({
      initialValues: {
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
      },
      validationSchema: CreateAccountSchema,
      onSubmit: (values) => {
        setAllowRedirect(false);
        mutation.mutate(values as SignUpFormValues);
      },
    });

  return (
    <View className=" flex-1">
      <StatusBar style="dark" />
      <CustomKeyBoardView className="bg-white flex-1" scrollEnabled={true}>
        <View
          className="px-5"
          style={{ paddingTop: top + hp(5), paddingBottom: hp(10) }}
        >
          <View className="items-center">
            <CustomText className=" tracking-tight" size={14}>
              Let’s get you onboard
            </CustomText>
            <CustomText className="font-bold tracking-tight mt-2" size={26}>
              Create Account
            </CustomText>
            <CustomText
              className="text-black/60 tracking-tight leading-[160%] mt-2"
              size={14}
              align="center"
            >
              Create a new account to get started exploring properties with ease
            </CustomText>
          </View>

          <View className="mt-6 gap-4">
            <CustomInput
              type="text"
              placeholder="First name"
              className="w-full"
              value={values.firstName}
              onChangeText={handleChange("firstName")}
              onBlur={handleBlur("firstName")}
              error={
                touched.firstName && typeof errors.firstName === "string"
                  ? errors.firstName
                  : undefined
              }
            />
            <CustomInput
              type="text"
              placeholder="Last name"
              className="w-full"
              value={values.lastName}
              onChangeText={handleChange("lastName")}
              onBlur={handleBlur("lastName")}
              error={
                touched.lastName && typeof errors.lastName === "string"
                  ? errors.lastName
                  : undefined
              }
            />
            <CustomInput
              type="email"
              placeholder="Email address"
              autoCapitalize="none"
              className="w-full"
              value={values.email}
              onChangeText={handleChange("email")}
              onBlur={handleBlur("email")}
              error={touched.email && errors.email ? errors.email : undefined}
            />
            <CustomInput
              type="password"
              placeholder="Password"
              className="w-full"
              value={values.password}
              onChangeText={handleChange("password")}
              onBlur={handleBlur("password")}
              error={
                touched.password && errors.password
                  ? errors.password
                  : undefined
              }
            />
            <CustomInput
              type="password"
              placeholder="Confirm password"
              className="w-full"
              value={values.confirmPassword}
              onChangeText={handleChange("confirmPassword")}
              onBlur={handleBlur("confirmPassword")}
              error={
                touched.confirmPassword && errors.confirmPassword
                  ? errors.confirmPassword
                  : undefined
              }
            />
          </View>

          <CustomButton
            label="Create Account"
            className="mt-10 mb-0"
            onPress={() => handleSubmit()}
            loading={mutation.isPending}
          />

          <View className="flex-row items-center max-w-[100%] mx-auto my-6">
            <LinearGradient
              colors={["#D1D1D1", "rgba(0,0,0,0)"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: 1 }}
            />
            <CustomText
              className="px-3 text-[#61646B] tracking-tight"
              size={14}
            >
              Already has an account?
            </CustomText>
            <LinearGradient
              colors={["rgba(0,0,0,0)", "#D1D1D1"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: 1 }}
            />
          </View>

          <CustomButton
            label="Sign In"
            className="bg-black/5 items-center justify-center mb-0"
            textClassName="text-black font-semibold tracking-tight"
            onPress={() => router.push("/(auth)/sign-in")}
          />

          <View className="mt-6 items-center">
            <View className='flex-row flex-wrap justify-center items-center'>
              <CustomText
                size={14}
                className="text-black/60 text-center tracking-tight"
              >
                By continuing you agree to our 
              </CustomText>
              <Pressable
                onPress={() => WebBrowser.openBrowserAsync('https://homello.org/privacy-policy').catch(err => console.log("Couldn't load page", err))}
              >
                <CustomText size={14} className="text-black tracking-tight" style={{ textDecorationLine: 'underline' }}>
                  {' '}Privacy Policy
                </CustomText>
              </Pressable>
              <CustomText
                size={14}
                className="text-black/60 text-center tracking-tight"
              >
                {' '}and 
              </CustomText>
              <Pressable
                onPress={() => WebBrowser.openBrowserAsync('https://homello.org/terms-of-service').catch(err => console.log("Couldn't load page", err))}
              >
                <CustomText size={14} className="text-black tracking-tight" style={{ textDecorationLine: 'underline' }}>
                  {' '}Terms and Conditions
                </CustomText>
              </Pressable>
            </View>
          </View>
          <TouchableOpacity
            className="items-center mt-6"
            onPress={() => {
              setGuest();
              router.replace(APP_AUTH_DEFAULT_PATH);
            }}
          >
            <CustomText
              className="text-[#0047FF] tracking-tight"
              size={14}
              style={{ textDecorationLine: 'underline' }}
            >
              Continue as Guest
            </CustomText>
          </TouchableOpacity>
        </View>
      </CustomKeyBoardView>
    </View>
  );
};

export default CreateAccountScreen;
