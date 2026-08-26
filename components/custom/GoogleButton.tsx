import GoogleIcon from "@/assets/icons/GoogleIcon";
import CustomButton from "../button/CustomButton";
import CustomText from "../text/CustomText";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { googleSignInMutation } from "@/lib/graphql/onboardingMutations";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import Toast from "react-native-toast-message";
import { getPendingReferringAgentId } from "@/lib/invite/pendingReferrer";
import { useAuthStore } from "@/store/useAuthStore";

const GoogleButton = () => {
  const setAuth = useAuthStore((s) => s.setAuth);

  const { mutate: googleSignIn, isPending: googleLoading } = useMutation({
    mutationFn: async (idToken: string) => {
      const referringAgentId = await getPendingReferringAgentId();
      console.log(idToken, "idToken")
      const result: any = await client.mutate({
        mutation: googleSignInMutation,
        variables: {
          input: {
            token: idToken,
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
      const token = data?.googleSignIn?.accessToken;
      const user = data?.googleSignIn?.user;
      const refreshToken = data?.googleSignIn?.refreshToken;

      if (token) {
        setAuth(token, user, true);
        if (refreshToken) {
          await AsyncStorage.setItem("refreshToken", refreshToken);
        }
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Google Sign-In Successful",
        });
      }
    },
    onError: (error: any) => {
      console.log("Google Sign-In Backend Error:", error);
      Toast.show({
        type: "error",
        text1: "Sign In Failed",
        text2: error.message || "Something went wrong with Google Sign-In",
      });
    },
  });

  const handleGoogleSignIn = async () => {
    try {
      const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
      const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

      if (Platform.OS === "ios" && !iosClientId) {
        Toast.show({
          type: "error",
          text1: "Sign In Failed",
          text2: "Google Sign-In is not configured for iOS.",
        });
        return;
      }

      if (Platform.OS === "android" && !webClientId) {
        Toast.show({
          type: "error",
          text1: "Sign In Failed",
          text2: "Google Sign-In is not configured for Android.",
        });
        return;
      }

      if (Platform.OS === "ios") {
        GoogleSignin.configure({ iosClientId });
      } else {
        GoogleSignin.configure({ webClientId });
      }

      if (Platform.OS === "android") {
        await GoogleSignin.hasPlayServices();
      }
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;

      if (idToken) {
        googleSignIn(idToken);
      } else {
        console.warn("No ID token found in Google Sign-In response", userInfo);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Could not retrieve Google ID Token",
        });
      }
    } catch (error: any) {
      console.log("Google Sign-In Error:", error);
      Toast.show({
        type: "error",
        text1: "Google Sign-In Error",
        text2: error.message || String(error),
      });
    }
  };

  return (
    <CustomButton
      onPress={handleGoogleSignIn}
      disabled={googleLoading}
      className="flex-row  gap-2 border border-black/10 bg-white items-center justify-center mb-0"
      textClassName="text-black"
    >
      <>
        <GoogleIcon />
        <CustomText className="ml-2 tracking-tight" size={16}>
          {googleLoading ? "Signing in..." : "Continue with Google"}
        </CustomText>
      </>
    </CustomButton>
  );
};

export default GoogleButton;
