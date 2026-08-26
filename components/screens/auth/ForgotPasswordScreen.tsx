import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomInput from "@/components/input/CustomInput";
import CustomButton from "@/components/button/CustomButton";
import { useFormik } from "formik";
import * as Yup from "yup";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { router } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { forgotPasswordMutation } from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import BackIcon from "@/assets/icons/BackIcon";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import { StatusBar } from "expo-status-bar";

const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
});

const ForgotPasswordScreen = () => {
  const { hp } = useScreenSize();
  const { top, bottom } = useInsets();

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const result: any = await client.mutate({
        mutation: forgotPasswordMutation,
        variables: { email: values.email },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: (data) => {
      console.log(data);
      router.replace({
        pathname: "/(auth)/verify-reset",
        params: { email: values.email },
      } as any);
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: err.message || "Could not send reset instruction",
      });
    },
  });

  const { handleChange, handleBlur, handleSubmit, values, errors, touched } =
    useFormik({
      initialValues: { email: "" },
      validationSchema: ForgotPasswordSchema,
      onSubmit: (v) => mutation.mutate(v),
    });

  return (
    <View className=" flex-1">
      <StatusBar style="dark" />

      <CustomKeyBoardView className="bg-white">
        <View className="px-5 flex-1" style={{ paddingTop: top + hp(2) }}>
          <Pressable
            onPress={() => router.back()}
            className="w-[40px] h-[40px] rounded-full border border-black/10 items-center justify-center"
          >
            <BackIcon />
          </Pressable>
          <View className="mt-4 items-center">
            <CustomText size={26} className="font-semibold tracking-tight">
              Forgot Password
            </CustomText>
            <CustomText
              size={14}
              className="text-[#475569] mt-2 text-center tracking-tight"
            >
              No worries! Enter your email address below and we will send you a
              code to reset password.
            </CustomText>
          </View>
          <View className="mt-8">
            <CustomInput
              type="email"
              label="E-mail"
              placeholder="Enter your email"
              className="w-full mt-2"
              value={values.email}
              onChangeText={handleChange("email")}
              onBlur={handleBlur("email")}
              error={touched.email && errors.email ? errors.email : undefined}
              autoCapitalize="none"
              hideIcon
            />
          </View>
        </View>
      </CustomKeyBoardView>
      <View className="px-5" style={{ paddingBottom: bottom + hp(2) }}>
        <CustomButton
          label="Send Reset Instruction"
          onPress={() => handleSubmit()}
          loading={mutation.isPending}
          textClassName="font-medium"
          textSize={14}
        />
      </View>
    </View>
  );
};

export default ForgotPasswordScreen;
