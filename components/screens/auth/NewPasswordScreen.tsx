import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomInput from "@/components/input/CustomInput";
import CustomButton from "@/components/button/CustomButton";
import { useFormik } from "formik";
import * as Yup from "yup";
import useScreenSize from "@/hooks/useScreenSize";
import useInsets from "@/hooks/useInsets";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { resetPasswordMutation } from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import BackIcon from "@/assets/icons/BackIcon";
import { StatusBar } from "expo-status-bar";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";

const ResetSchema = Yup.object().shape({
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), undefined], "Passwords must match")
    .required("Please confirm your password"),
});

const NewPasswordScreen = () => {
  const { hp } = useScreenSize();
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{
    email?: string;
    code?: string;
    accessToken?: string;
  }>();

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      if (!params.accessToken) {
        throw new Error("Access token is required");
      }

      const result: any = await client.mutate({
        mutation: resetPasswordMutation,
        variables: {
          input: {
            resetToken: params.accessToken,
            newPassword: values.password,
          },
        },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: () => {
      router.navigate("/(auth)/reset-success");
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: err.message || "Could not reset password",
      });
    },
  });

  const { handleChange, handleBlur, handleSubmit, values, errors, touched } =
    useFormik({
      initialValues: { password: "", confirmPassword: "" },
      validationSchema: ResetSchema,
      onSubmit: (v) => mutation.mutate(v),
    });

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <CustomKeyBoardView className="px-5 flex-1">
        <Pressable
          onPress={() => router.back()}
          style={{ marginTop: top + hp(2) }}
          className="w-[40px] h-[40px] rounded-full border border-black/10 items-center justify-center"
        >
          <BackIcon />
        </Pressable>

        <View className="mt-4 items-center">
          <CustomText size={26} className=" font-semibold tracking-tight ">
            Create New Password
          </CustomText>
          <CustomText
            size={14}
            className="text-[#475569] mt-2 text-center tracking-tight"
          >
            Please enter and confirm your new password.
          </CustomText>
          <CustomText
            size={14}
            className="text-[#475569] mt-2 text-center tracking-tight"
          >
            You will need to login after you reset.
          </CustomText>
        </View>

        <View className="mt-8">
          <CustomText size={14} className="tracking-tight text-black">
            Password
          </CustomText>
          <CustomInput
            type="password"
            placeholder="********"
            className="w-full mt-2"
            value={values.password}
            onChangeText={handleChange("password")}
            onBlur={handleBlur("password")}
            error={
              touched.password && errors.password ? errors.password : undefined
            }
          />
          <CustomText size={12} className="mt-2 text-black/50">
            must contain 8 char.
          </CustomText>
        </View>

        <View className="mt-6">
          <CustomText size={14} className="tracking-tight text-black">
            Confirm Password
          </CustomText>
          <CustomInput
            type="password"
            placeholder="********"
            className="w-full mt-2"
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
      </CustomKeyBoardView>

      <View className="px-5" style={{ paddingBottom: bottom + hp(2) }}>
        <CustomButton
          label="Reset Password"
          onPress={() => handleSubmit()}
          loading={mutation.isPending}
          textClassName="font-medium"
          textSize={14}
        />
      </View>
    </View>
  );
};

export default NewPasswordScreen;
