import { Link, Stack } from "expo-router";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View>
        <CustomText>This screen doesn&apos;t exist.</CustomText>
        <Link href="/">
          <CustomText>Go to home screen!</CustomText>
        </Link>
      </View>
    </>
  );
}
