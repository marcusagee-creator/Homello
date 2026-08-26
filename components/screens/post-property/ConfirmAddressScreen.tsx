import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import { router, type Href } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import PostPropertyScaffold from "./components/PostPropertyScaffold";
import { cn } from "@/utils/cn";
import { toast } from "@/utils/toast";
import { usePostPropertyStore } from "@/store/usePostPropertyStore";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import DraftOrdersOutlineRounded from "@/assets/icons/DraftOrdersOutlineRounded";
import { draftService } from "@/lib/services/draftService";
import {
  getPlaceLatLng,
  getPlaceSuggestions,
  type PlaceSuggestion,
} from "@/utils/func/google-map";

const ConfirmAddressScreen = () => {
  const addressQuery = usePostPropertyStore((s) => s.addressQuery);
  const setAddressQuery = usePostPropertyStore((s) => s.setAddressQuery);
  const setConfirmedAddress = usePostPropertyStore(
    (s) => s.setConfirmedAddress,
  );
  const setConfirmedCoords = usePostPropertyStore((s) => s.setConfirmedCoords);

  const hasData = !!addressQuery || !!usePostPropertyStore.getState().confirmedAddress;

  const handleGoBack = () => {
    router.back();
  };

  const formik = useFormik({
    initialValues: { addressQuery: addressQuery ?? "" },
    enableReinitialize: true,
    validateOnMount: true,
    validationSchema: Yup.object({
      addressQuery: Yup.string()
        .trim()
        .min(2, "Address must be at least 2 characters")
        .required("Address is required"),
    }),
    onSubmit: (values) => {
      const value = values.addressQuery.trim();
      if (!value) return;
      setConfirmedAddress(value);
      setConfirmedCoords(null);
      router.push("/post-property/basic-details" as unknown as Href);
    },
  });

  const [focused, setFocused] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [resolving, setResolving] = useState<string | null>(null);

  useEffect(() => {
    const q = formik.values.addressQuery.trim();
    let cancelled = false;
    if (!q) {
      setSuggestions([]);
      return;
    }
    (async () => {
      const res = await getPlaceSuggestions(q, { types: "address" });
      if (!cancelled) setSuggestions(res);
    })().catch(() => {
      if (!cancelled) setSuggestions([]);
    });
    return () => {
      cancelled = true;
    };
  }, [formik.values.addressQuery]);

  const visibleSuggestions = useMemo(() => suggestions, [suggestions]);

  const canContinue =
    formik.values.addressQuery.trim().length > 0 && formik.isValid;
  const addressError =
    formik.touched.addressQuery && formik.errors.addressQuery
      ? formik.errors.addressQuery
      : undefined;

  return (
    <PostPropertyScaffold
      title="Confirm House Address"
      headerSubtitle="Tell us a bit about your home"
      showProgress={false}
      onBack={handleGoBack}
      bottom={
        <View className="flex-row items-center gap-3">
          <Pressable
            disabled={!hasData}
            onPress={async () => {
              const saved = await draftService.saveDraft(
                usePostPropertyStore.getState(),
              );
              usePostPropertyStore.getState().setDraftId(saved.draftId);
              toast.success("Saved as draft");
              router.replace("/(tabs)");
            }}
            className={cn(
              "flex-row items-center gap-2 px-4 h-[56px] rounded-[18px] border border-black/10 bg-white",
              !hasData && "opacity-50",
            )}
          >
            <DraftOrdersOutlineRounded
              size={22}
              color={!hasData ? "#9CA3AF" : "#111827"}
            />
            <CustomText
              size={14}
              className={cn(
                "font-semibold",
                !hasData ? "text-gray-400" : "text-black",
              )}
            >
              Save as draft
            </CustomText>
          </Pressable>

          <View className="flex-1">
            <CustomButton
              label="Next"
              className="mb-0 rounded-[18px]"
              height={56}
              disabled={!canContinue}
              onPress={() => formik.handleSubmit()}
            />
          </View>
        </View>
      }
    >
      <CustomText className="text-black/60 leading-tight max-w-[95%]" size={14}>
        Find out how much your home could sell with a showcase listing in as
        little as 3 minutes
      </CustomText>

      <View className="mt-6">
        <CustomInput
          value={formik.values.addressQuery}
          onChangeText={(t) => {
            formik.setFieldValue("addressQuery", t);
            setAddressQuery(t);
            setConfirmedAddress(null);
            setConfirmedCoords(null);
          }}
          placeholder="New york"
          placeholderTextColor="#9CA3AF"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            formik.setFieldTouched("addressQuery", true);
          }}
          error={addressError}
          hideIcon
        />

        {focused &&
        formik.values.addressQuery.trim().length > 0 &&
        visibleSuggestions.length > 0 ? (
          <View
            className={cn(
              "mt-4 rounded-[20px] bg-white border border-black/10 overflow-hidden",
            )}
            style={{
              shadowColor: "#000000",
              shadowOpacity: 0.06,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 8,
            }}
          >
            {visibleSuggestions.map((s, idx) => {
              const isSelected = selected === s.description;
              return (
                <Pressable
                  key={s.placeId || s.description}
                  onPress={() => {
                    (async () => {
                      setResolving(s.placeId);
                      const details = await getPlaceLatLng(s.placeId);
                      const lat = details?.lat ?? 0;
                      const lng = details?.lng ?? 0;
                      const nextAddress = details?.address ?? s.description;

                      formik.setFieldValue("addressQuery", nextAddress);
                      setAddressQuery(nextAddress);
                      setSelected(nextAddress);
                      setConfirmedAddress(nextAddress);
                      setConfirmedCoords(details ? { lat, lng } : null);
                      setFocused(false);
                      setResolving(null);
                    })().catch(() => setResolving(null));
                  }}
                  className={cn(
                    "px-4 py-4 flex-row items-center",
                    idx > 0 ? "border-t border-[#E4E9F2]" : "",
                  )}
                >
                  <MapPinIcon
                    size={20}
                    color={isSelected ? "#0047FF" : "#000000"}
                  />

                  <CustomText
                    className={cn(
                      "ml-2 tracking-tight",
                      isSelected ? "text-primary" : "text-black",
                    )}
                    size={14}
                  >
                    {s.description}
                  </CustomText>

                  {resolving === s.placeId ? (
                    <ActivityIndicator
                      size="small"
                      color="#000000"
                      style={{ marginLeft: "auto" }}
                    />
                  ) : (
                    <ChevronRight
                      size={18}
                      color="#9CA3AF"
                      style={{ marginLeft: "auto" }}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>
    </PostPropertyScaffold>
  );
};

export default ConfirmAddressScreen;
