import AppleIcon from "@/assets/icons/AppleIcon";
import CustomButton from "../button/CustomButton";
import CustomText from "../text/CustomText";

import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { appleSignInMutation } from "@/lib/graphql/onboardingMutations";
import client from "@/lib/ApolloClient";
import { useMutation } from "@tanstack/react-query";
import { getPendingReferringAgentId } from "@/lib/invite/pendingReferrer";
import { useAuthStore } from "@/store";
import { Platform } from "react-native";

const AppleButton = () => {
  const setAuth = useAuthStore((s) => s.setAuth);

  const { mutate: appleSignIn, isPending } = useMutation({
    mutationFn: async (identityToken: string) => {
      const referringAgentId = await getPendingReferringAgentId();
      const result: any = await client.mutate({
        mutation: appleSignInMutation,
        variables: {
          input: {
            identityToken,
            ...(referringAgentId ? { referringAgentId } : {}),
          },
        },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: async (data: any) => {
      const token = data?.appleSignIn?.accessToken;
      const user = data?.appleSignIn?.user;
      const refreshToken = data?.appleSignIn?.refreshToken;
      console.log("[AppleSignIn] backend success", {
        hasAccessToken: !!token,
        hasRefreshToken: !!refreshToken,
        userId: user?.id,
        user
      });
    
      if (token) {
        setAuth(token, user);
        if (refreshToken) {
          await AsyncStorage.setItem("refreshToken", refreshToken);
        }
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Apple Sign-In Successful",
        });
      }
    },
    onError: (error: any) => {
      console.log("[AppleSignIn] backend error", {
        message: error?.message,
        name: error?.name,
        error
      });
      Toast.show({
        type: "error",
        text1: "Sign In Failed",
        text2: error.message || "Something went wrong with Apple Sign-In",
      });
    },
  });

  const handleAppleSignIn = async () => {
    try {
      if (Platform.OS !== "ios") {
        Toast.show({
          type: "error",
          text1: "Not available",
          text2: "Apple Sign-In is only available on iOS devices.",
        });
        return;
      }

      const AppleAuthentication = await import("expo-apple-authentication");
      const response = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      const identityToken = response.identityToken;
      if (identityToken) {
        appleSignIn(identityToken);
      } else {
        Toast.show({
          type: "error",
          text1: "Sign In Failed",
          text2: "No identity token returned by Apple",
        });
      }
    } catch (error: any) {
      if (error?.code === "ERR_CANCELED") {
        Toast.show({
          type: "info",
          text1: "Cancelled",
          text2: "Apple Sign-In was cancelled",
        });
        return;
      }
      Toast.show({
        type: "error",
        text1: "Sign In Error",
        text2: error?.message || "Unable to sign in with Apple",
      });
    }
  };

  return (
    <CustomButton
      onPress={handleAppleSignIn}
      disabled={isPending}
      className="flex-row border  gap-2 border-black/10 bg-white items-center justify-center mb-0"
      textClassName="text-black"
    >
      <>
        <AppleIcon />
        <CustomText className="ml-2 tracking-tight" size={16}>
          {isPending ? "Signing in..." : "Continue with Apple"}
        </CustomText>
      </>
    </CustomButton>
  );
};

export default AppleButton;
