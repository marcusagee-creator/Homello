import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { router, useSegments } from "expo-router";
import BackIcon from "@/assets/icons/BackIcon";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

const ROUTE_ORDER = [
  "index",
  "buying-stage",
  "location",
  "plans",
  "property-type",
  "budget",
  "monthly-mortgage",
  "down-payment",
  "personal-details",
  "agent",
  "us-citizen",
  "citizenship-status",
  "foreclosure",
  "bankruptcy-short-sale",
  "borrower-type",
  "military-affiliation",
  "first-time",
  "credit-score",
  "income-sources",
  "yearly-income",
  "annual-gross-income",
  "accounts-opened",
  "additional-funds",
  "review",
];

const PROGRESS_SEGMENTS = ROUTE_ORDER.length;

type Props = {
  navigation?: any;
  route?: { name: string };
};

const PreQualHeader = ({ navigation: propNav, route: propRoute }: Props) => {
  const { top } = useSafeAreaInsets();
  const globalNav = useNavigation();
  const segments = useSegments();

  const navigation = propNav || globalNav;

  // Try to get the route name from props, then from expo-router segments
  let currentRouteName = propRoute?.name;
  if (!currentRouteName) {
    const lastSegment = segments[segments.length - 1];
    currentRouteName = lastSegment || "index";
  }

  const idx = ROUTE_ORDER.indexOf(currentRouteName);
  const step = idx >= 0 ? idx + 1 : 1;
  const filledSegments = step;

  return (
    <View style={{ paddingTop: top + 10 }} className="bg-white px-5 pb-4">
      <View className="flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-[48px] h-[48px] rounded-full border border-[#E5E7EB] items-center justify-center bg-white"
        >
          <BackIcon />
        </Pressable>
        <CustomText
          size={22}
          className="ml-4 tracking-tight text-black font-semibold"
        >
          Get pre-qualified
        </CustomText>
      </View>

      <View className="flex-row mt-5 gap-2">
        {Array.from({ length: PROGRESS_SEGMENTS }).map((_, i) => (
          <View
            key={`prequal-progress-${i}`}
            className={cn(
              "flex-1 h-[6px] rounded-full",
              i < filledSegments ? "bg-primary" : "bg-[#E5E7EB]",
            )}
          />
        ))}
      </View>
    </View>
  );
};

export default PreQualHeader;
