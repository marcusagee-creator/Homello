import { useEffect, useMemo, useState } from "react";
import { View, TouchableOpacity, Pressable, Text, TouchableWithoutFeedback, Keyboard } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import { router, useLocalSearchParams } from "expo-router";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import {
  verifiyOtpMutation,
  resendOtpMutation,
} from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import BackIcon from "@/assets/icons/BackIcon";
import { StatusBar } from "expo-status-bar";

const VerifyResetScreen = () => {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const params = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState("");
  const [timer, setTimer] = useState(59);

  useEffect(() => {
    let id: any;
    if (timer > 0) {
      id = setTimeout(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearTimeout(id);
  }, [timer]);

  const verifyMutation = useMutation({
    mutationFn: async (payload: { email: string; otp: string }) => {
      const result: any = await client.mutate({
        mutation: verifiyOtpMutation,
        variables: { input: payload },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }

      console.log(result, "result");
      return result.data;
    },
    onSuccess: (data: any, variables) => {
      if (data?.verifyEmailOtp?.success) {
        if (!data.verifyEmailOtp.accessToken) {
          Toast.show({
            type: "error",
            text1: "Error",
            text2: "No access token received",
          });
          return;
        }
        Toast.show({
          type: "success",
          text1: "Verified",
          text2: data.verifyEmailOtp.message || "Email verified",
        });

        console.log(variables, "variables");
        router.replace({
          pathname: "/(auth)/new-password",
          params: {
            email: variables.email,
            otp: variables.otp,
            accessToken: data.verifyEmailOtp.accessToken,
          },
        } as any);

      } else {
        console.log(data, "data");
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data?.verifyEmailOtp?.message || "Verification failed",
        });
      }
    },
    onError: (err: any) => {
      console.log(err, "err");
      Toast.show({
        type: "error",
        text1: "Error",
        text2: err.message || "Invalid code",
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: async () => {
      const result: any = await client.mutate({
        mutation: resendOtpMutation,
        variables: { email: params.email },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: () => {
      setTimer(59);
      Toast.show({
        type: "success",
        text1: "Code resent",
        text2: "Please check your email",
      });
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: err.message || "Could not resend code",
      });
    },
  });

  const canVerify = useMemo(() => code.trim().length >= 4, [code]);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View className="flex-1 bg-white">
        <StatusBar style="dark" />

        <View className="px-5 flex-1" style={{ paddingTop: top + hp(2) }}>
          <Pressable
            onPress={() => router.back()}
            className="w-[40px] h-[40px] rounded-full bg-[#F1F5F9] items-center justify-center"
          >
            <BackIcon />
          </Pressable>
          <View className="mt-4 items-center">
            <CustomText size={26} className=" font-semibold tracking-tight ">
              Verify Account
            </CustomText>
            <CustomText
              size={14}
              className="text-black/70 mt-2 text-center tracking-tight flex-shrink-0  inline-flex  flex-rol"
            >
              Code has been sent to{" "}
              <CustomText
                className="font-semibold tracking-tight flex-shrink-0"
                size={14}
              >
                {params.email}
              </CustomText>
              . Enter the code to verify your account.
            </CustomText>
          </View>
          <View className="mt-8">
            <CustomText size={14} className="text-black/70 tracking-tight">
              Enter Code
            </CustomText>
            <CustomInput
              placeholder="4 Digit Code"
              className="w-full mt-2"
              value={code}
              onChangeText={(v) => setCode(v.replace(/[^0-9]/g, ""))}
              keyboardType="number-pad"
              maxLength={5}
              hideIcon
            />
          </View>
          <View className="items-center mt-6 flex-1 justify-center py-4">
            <View className="flex-row items-center">
              <CustomText size={14} className="text-black/60">
                Didn’t Receive Code?
              </CustomText>
              <TouchableOpacity
                onPress={() => resendMutation.mutate()}
                disabled={timer > 0 || resendMutation.isPending}
              >
                <CustomText
                  size={14}
                  className={`ml-2 font-semibold tracking-tight ${timer > 0 ? "text-black/30" : "text-primary"}`}
                >
                  Resend Code
                </CustomText>
              </TouchableOpacity>
            </View>
            <CustomText size={14} className="mt-2 text-black/60">
              Resend code in 0:{String(timer).padStart(2, "0")}
            </CustomText>
          </View>
        </View>

        <View className="px-5" style={{ paddingBottom: bottom + hp(2) }}>
          <CustomButton
            label="Verify Account"
            onPress={() =>
              verifyMutation.mutate({ email: params.email!, otp: code })
            }
            disabled={!canVerify}
            loading={verifyMutation.isPending}
            textClassName="font-medium"
            textSize={14}
          />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default VerifyResetScreen;
