import { useState } from "react";
import { View, ScrollView, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { router, useSegments, type Href } from "expo-router";
import BackIcon from "@/assets/icons/BackIcon";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import Toast from "react-native-toast-message";
import PropertyTypeCard from "@/components/onboarding/PropertyTypeCard";
import CustomInput from "@/components/input/CustomInput";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";
import { stripNonDigits } from "@/utils/formatters";
import { updateUserMutation } from "@/lib/graphql/onboardingMutations";
import {
  PropertyType as GqlPropertyType,
  Role,
} from "@/lib/graphql/graphql.schema";
import { useAuthStore } from "@/store/useAuthStore";
import { getOnboardingPrev, getOnboardingNext } from "@/utils/onboarding";
import { getPrimaryRole } from "@/utils/permissions/auth-abac";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { StatusBar } from "expo-status-bar";

type PropertyKey =
  | "single_family"
  | "condo"
  | "town_house"
  | "multi_family"
  | "lot_land"
  | "others";

const propertyOptions: { key: PropertyKey; label: string; image?: any }[] = [
  {
    key: "single_family",
    label: "Single Family",
    image: require("@/assets/images/Image.png"),
  },
  {
    key: "condo",
    label: "Condo",
    image: require("@/assets/images/Image(1).png"),
  },
  {
    key: "town_house",
    label: "Town House",
    image: require("@/assets/images/Image(2).png"),
  },
  {
    key: "multi_family",
    label: "Multi-family",
    image: require("@/assets/images/Image(3).png"),
  },
  {
    key: "lot_land",
    label: "Lot/Land",
    image: require("@/assets/images/Image(4).png"),
  },
  { key: "others", label: "Others" },
];

const PreferencesScreen = () => {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);
  const role = getPrimaryRole(user?.roles) as Role;
  const skipScreen = useOnboardingStore((s) => s.skipScreen);

  const [min, setMin] = useState<number | null>(null);
  const [max, setMax] = useState<number | null>(null);
  const [selectedType, setSelectedType] = useState<PropertyKey | null>(null);
  const [customType, setCustomType] = useState<string>("");

  const toggleType = (key: PropertyKey) => {
    setSelectedType((prev) => (prev === key ? null : key));
  };

  const keyToEnum: Record<PropertyKey, GqlPropertyType> = {
    single_family: GqlPropertyType.SingleFamily,
    condo: GqlPropertyType.Condo,
    town_house: GqlPropertyType.TownHouse,
    multi_family: GqlPropertyType.MultiFamily,
    lot_land: GqlPropertyType.LotLand,
    others: GqlPropertyType.Other,
  };

  const mutation = useMutation({
    mutationFn: async () => {
      if (!user?.id || !selectedType) {
        throw new Error("Missing user or selection");
      }
      const gqlType = keyToEnum[selectedType];
      const result: any = await client.mutate({
        mutation: updateUserMutation,
        variables: {
          userId: user.id,
          input: {
            minPrice: min ?? undefined,
            maxPrice: max ?? undefined,
            propertyType: [gqlType],
            customPropertyType:
              selectedType === "others" && customType.trim()
                ? customType.trim()
                : undefined,
          },
        },
      });
      if (result.errors) {
        throw new Error(result.errors[0].message);
      }
      return result.data;
    },
    onSuccess: (data: any) => {
      if (data?.updateUser) {
        updateUserStore({
          preferences: data.updateUser.preferences,
        });
      }
      const next = getOnboardingNext(role, currentPath);
      console.log(currentPath, "currentPath", next, "next");

      if (next) {
        router.replace(next as unknown as Href);
      }
    },
    onError: (err: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: err.message || "Could not save preferences",
      });
    },
  });

  const canContinue =
    selectedType != null &&
    (min == null || max == null || (min ?? 0) <= (max ?? 0));

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{
          paddingTop: top + 10,
          paddingBottom: bottom + hp(2),
        }}
      >
        <View className="flex-row items-center mb-6">
          <Pressable
            onPress={() => {
              const prev = getOnboardingPrev(role, currentPath);
              if (prev) router.replace(prev as unknown as Href);
              else router.back();
            }}
            className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
          >
            <BackIcon />
          </Pressable>
          <CustomText size={14} className="ml-3 tracking-tight">
            Step 5 of 6
          </CustomText>
          <Pressable
            className="ml-auto"
            onPress={() => {
              skipScreen(currentPath);
              if (role) {
                const next = getOnboardingNext(role, currentPath);
                if (next) {
                  router.push(next as unknown as Href);
                  return;
                }
              }
              router.push("/(onboarding)/location");
            }}
          >
            <CustomText
              size={14}
              className="text-primary font-semibold tracking-tight"
            >
              Skip
            </CustomText>
          </Pressable>
        </View>

        <CustomText size={26} className="font-bold tracking-tight">
          Tell us a little more about what you’re looking for.
        </CustomText>

        <View className="mt-6">
          <CustomText size={14} className="tracking-tight text-black">
            Price range
          </CustomText>
          <View className="flex-row gap-3 mt-3">
            <View className="flex-1">
              <CustomCurrencyInput
                label="Min"
                placeholderNumber="Minimum"
                value={min != null ? String(min) : ""}
                onChangeValue={(v) => {
                  const digits = stripNonDigits(v ?? "");
                  setMin(digits ? Number(digits) : null);
                }}
                error={
                  min != null && max != null && min > max
                    ? "Minimum should be less than or equal to Maximum"
                    : undefined
                }
              />
            </View>
            <View className="flex-1">
              <CustomCurrencyInput
                label="Max"
                placeholderNumber="Maximum"
                value={max != null ? String(max) : ""}
                onChangeValue={(v) => {
                  const digits = stripNonDigits(v ?? "");
                  setMax(digits ? Number(digits) : null);
                }}
                error={
                  min != null && max != null && min > max
                    ? "Maximum should be greater than or equal to Minimum"
                    : undefined
                }
              />
            </View>
          </View>
        </View>

        <View className="mt-6">
          <CustomText size={14} className="tracking-tight text-black font-bold">
            Property Type
          </CustomText>

          <View className="mt-3 flex-row flex-wrap justify-between gap-y-3">
            {propertyOptions.map(({ key, label, image }) => (
              <PropertyTypeCard
                key={key}
                label={label}
                image={image}
                selected={selectedType === key}
                onPress={() => toggleType(key)}
              />
            ))}
          </View>

          {selectedType === "others" ? (
            <View className="mt-4">
              <CustomInput
                placeholder="Specify property type"
                value={customType}
                onChangeText={setCustomType}
                hideIcon
              />
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View className="px-5" style={{ paddingBottom: bottom + hp(2) }}>
        <CustomButton
          label="Continue"
          className="mt-6 mb-0"
          disabled={!canContinue || mutation.isPending}
          loading={mutation.isPending}
          onPress={() => mutation.mutate()}
        />
      </View>
    </View>
  );
};

export default PreferencesScreen;
