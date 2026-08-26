import { useEffect, useMemo, useState } from "react";
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { LinearGradient } from "expo-linear-gradient";
import { OtpInput } from "react-native-otp-entry";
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
import { useAuthStore } from "@/store/useAuthStore";
import { useUser } from "@/contexts";
import { StatusBar } from "expo-status-bar";

const VerifyScreen = () => {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const params = useLocalSearchParams<{ email?: string }>();
  const { setAuth, logout } = useAuthStore((s) => s);
  const { refreshUser, user } = useUser();
  const email =
    typeof params.email === "string" ? params.email : user?.email || undefined;

  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(120);
  const canResend = secondsLeft === 0;

  const verifyMutation = useMutation({
    mutationFn: async (payload: { email: string; otp: string }) => {
      const result: any = await client.mutate({
        mutation: verifiyOtpMutation,
        variables: { input: payload },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: async (data: any) => {
      if (data?.verifyEmailOtp?.success) {
        if (data.verifyEmailOtp.accessToken) {
          setAuth(data.verifyEmailOtp.accessToken, {
            ...user,
            userDetails: {
              ...user?.userDetails,
              isEmailVerified: true,
            },
          } as any);
        }
        await refreshUser({ load: false });
        console.log(data);
        Toast.show({
          type: "success",
          text1: "Verified",
          text2: data.verifyEmailOtp.message || "Email verified",
        });
        router.replace("/(onboarding)");
      } else {
        console.log(data, "data");
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data?.verifyEmailOtp?.message || "Verification failed",
        });
      }
    },
    onError: (error: any) => {
      console.log(error, "err");

      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Something went wrong",
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: async (emailValue: string) => {
      const result: any = await client.mutate({
        mutation: resendOtpMutation,
        variables: { email: emailValue },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: (data: any) => {
      if (data?.resendOtp?.success) {
        setSecondsLeft(120);
        Toast.show({
          type: "success",
          text1: "OTP Sent",
          text2: data.resendOtp.message || "A new OTP has been sent",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: data?.resendOtp?.message || "Could not resend OTP",
        });
      }
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Something went wrong",
      });
    },
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  const mmss = useMemo(() => {
    const mm = String(Math.floor(secondsLeft / 60)).padStart(1, "0");
    const ss = String(secondsLeft % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }, [secondsLeft]);

  const handleResend = () => {
    if (!canResend) return;
    if (!email) {
      Toast.show({
        type: "error",
        text1: "Missing Email",
        text2: "No email provided for resending OTP",
      });
      return;
    }
    resendMutation.mutate(email);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View
        style={{ paddingTop: top + hp(5) }}
        className="flex-1 bg-white px-5 "
      >
        <StatusBar style="dark" />

        <View className="items-center">
          <CustomText className="text-[#61646B] tracking-tight" size={14}>
            Verify your email
          </CustomText>
          <CustomText className="font-bold tracking-tight mt-2" size={26}>
            Enter OTP
          </CustomText>
          <CustomText
            className="text-black/60 tracking-tight text-center mt-2"
            size={14}
          >
            We have sent you an otp for verification on your email{" "}
            <CustomText className="text-black" size={14}>
              {email ?? "your email"}
            </CustomText>
          </CustomText>
        </View>

        <View className="mt-6 items-center">
          <OtpInput
            numberOfDigits={5}
            type="numeric"
            autoFocus={false}
            blurOnFilled
            focusColor="#0047FF"
            placeholder="•"
            onTextChange={setOtp}
            theme={{
              containerStyle: {
                width: "auto",
                gap: 10,
              },
              pinCodeContainerStyle: {
                width: 60,
                height: 60,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: "#E4E9F2",
                backgroundColor: "#FFFFFF",
              },
              focusedPinCodeContainerStyle: {
                borderColor: "#0047FF",
              },
              pinCodeTextStyle: {
                fontSize: 18,
                color: "#0A0A0A",
                fontWeight: "600",
                textAlign: "center",
                lineHeight: 60,
              },
              placeholderTextStyle: {
                color: "#CFCFCF",
                fontSize: 50,
                textAlign: "center",
                lineHeight: 55,
              },
            }}
          />
        </View>

        <View className="mt-3 flex-row justify-between items-center px-2">
          <CustomText className="text-black/60 tracking-tight" size={14}>
            Resend in{" "}
            <CustomText className="font-black black/60" size={14}>
              {mmss}
            </CustomText>
          </CustomText>
          <TouchableOpacity disabled={!canResend} onPress={handleResend}>
            <CustomText
              color={canResend ? "#0047FF" : "#9CA3AF"}
              className="tracking-tight font-semibold"
              size={14}
            >
              Resend OTP
            </CustomText>
          </TouchableOpacity>
        </View>

        <View
          style={{ paddingBottom: bottom + hp(2) }}
          className=" flex-1  items-end justify-end"
        >
          <CustomButton
            label="Continue"
            className="mt-6 mb-0"
            disabled={otp.length !== 5 || verifyMutation.isPending || !email}
            loading={verifyMutation.isPending}
            onPress={() => {
              if (!email) {
                Toast.show({
                  type: "error",
                  text1: "Missing Email",
                  text2: "No email provided for verification",
                });
                return;
              }
              verifyMutation.mutate({ email, otp });
            }}
          />

          <View className="flex-row items-center max-w-[100%] mx-auto my-6">
            <LinearGradient
              colors={["#D1D1D1", "rgba(0,0,0,0)"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: 1 }}
            />
            <CustomText className="px-3 text-black/60 tracking-tight" size={14}>
              Wrong Email? go back to
            </CustomText>
            <LinearGradient
              colors={["rgba(0,0,0,0)", "#D1D1D1"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: 1 }}
            />
          </View>

          <CustomButton
            label="Create Account"
            className="bg-black/5 items-center justify-center mb-0"
            textClassName="text-black font-semibold tracking-tight"
            onPress={() => {
              logout({ redirect: false });
              router.push("/(auth)/create-account");
            }}
          />
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default VerifyScreen;
