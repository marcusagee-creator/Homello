import React, { useCallback, useMemo, useState } from "react";
import { Modal, Pressable, View } from "react-native";
import { router, type Href } from "expo-router";
import { toBase64 } from "@/utils/image";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import PostPropertyScaffold from "./components/PostPropertyScaffold";
import { cn } from "@/utils/cn";
import { toast } from "@/utils/toast";
import { usePostPropertyStore } from "@/store/usePostPropertyStore";
import DraftOrdersOutlineRounded from "@/assets/icons/DraftOrdersOutlineRounded";
import { draftService } from "@/lib/services/draftService";
import { propertyService } from "@/lib/services/propertyService";
import type { CreatePropertyInput } from "@/lib/graphql/graphql.schema";
import PhotoSection from "./components/PhotoSection";

const PhotosScreen = () => {
  const [submitting, setSubmitting] = useState(false);
  const reset = usePostPropertyStore((s) => s.reset);
  const photos = usePostPropertyStore((s) => s.photos);
  const state = usePostPropertyStore((s) => s);

  const hasAnyPhotos = useMemo(() => {
    return (
      (photos.interior ?? []).length > 0 ||
      (photos.exterior ?? []).length > 0 ||
      (photos.neighbourhood ?? []).length > 0
    );
  }, [photos]);

  const saveDraft = useCallback(async () => {
    const saved = await draftService.saveDraft(state);
    usePostPropertyStore.getState().setDraftId(saved.draftId);
    toast.success("Saved as draft");
    router.replace("/(tabs)");
  }, [state]);

  const handleGoBack = () => {
    router.back();
  };

  const parseNumber = (v?: string | null) => {
    if (!v) return undefined;
    const num = Number(String(v).replace(/,/g, "").trim());
    return Number.isFinite(num) ? num : undefined;
  };

  const toTitleCase = (s: string) =>
    s
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const buildInput = (): CreatePropertyInput => {
    const {
      propertyType,
      bedrooms,
      fullBaths,
      halfBaths,
      quarterBaths,
      livingAreaSqft,
      lotSizeAcres,
      yearBuilt,
      hoaDuesMonthly,
      basementSqft,
      description,
      contactPhoneCountryCode,
      contactPhoneNumber,
      numberOfRooms,
      numberOfStories,
      numberOfParkingSpaces,
      streetAddress,
      city,
      state: st,
      zipCode,
      confirmedCoords,
      features,
      price,
    } = state;

    const titleParts: string[] = [];
    if (bedrooms) titleParts.push(`${bedrooms} Bed`);
    if (fullBaths) titleParts.push(`${fullBaths} Bath`);
    if (propertyType) titleParts.push(toTitleCase(propertyType));
    if (city) titleParts.push(`in ${city}`);
    const title = titleParts.length
      ? titleParts.join(" ")
      : "Owner Listed Property";

    return {
      title,
      description: description || undefined,
      phoneNo:
        contactPhoneNumber && contactPhoneCountryCode
          ? `${contactPhoneCountryCode}${contactPhoneNumber}`
          : undefined,
      price: parseNumber(price),
      address: {
        streetAddress: streetAddress || undefined,
        city: city || undefined,
        state: st || undefined,
        zipCode: zipCode || undefined,
        coordinates: confirmedCoords
          ? { lat: confirmedCoords.lat, lng: confirmedCoords.lng }
          : undefined,
      },
      noOfRooms: parseNumber(numberOfRooms),
      noOfBedrooms: parseNumber(bedrooms),
      noOfFullBathRooms: parseNumber(fullBaths),
      noOf12BathRooms: parseNumber(halfBaths) ?? parseNumber(quarterBaths),
      livingArea: parseNumber(livingAreaSqft),
      basementArea: parseNumber(basementSqft),
      garageSpaces: parseNumber(numberOfParkingSpaces),
      lotSizeAcres: parseNumber(lotSizeAcres),
      yearBuilt: parseNumber(yearBuilt),
      hoaDuesPerMonth: parseNumber(hoaDuesMonthly),
      stories: parseNumber(numberOfStories),
      propertyType: propertyType || undefined,
      coolingType: features.coolingType?.length
        ? features.coolingType
        : undefined,
      heatingType: features.heatingType?.length
        ? features.heatingType
        : undefined,
      heatingFuelType: features.heatingFuel?.length
        ? features.heatingFuel
        : undefined,
      roofType: features.roof?.length ? features.roof : undefined,
      viewType: features.view?.length ? features.view : undefined,
      parkingType: features.parking?.length ? features.parking : undefined,
      rooms: features.rooms?.length ? features.rooms : undefined,
      roomDetails: undefined,
      basementDetails: features.basement?.length
        ? features.basement
        : undefined,
      floorCovering: features.floorCovering?.length
        ? features.floorCovering
        : undefined,
      indoorFeatures: features.indoorFeatures?.length
        ? features.indoorFeatures
        : undefined,
      buildingAmenities: features.buildingAmenities?.length
        ? features.buildingAmenities
        : undefined,
      architectureStyle: features.architecturalStyle?.length
        ? features.architecturalStyle
        : undefined,
      exterior: features.exterior?.length ? features.exterior : undefined,
      outdoorAmenities: features.outdoorAmenities?.length
        ? features.outdoorAmenities
        : undefined,
    };
  };

  const imageUris = () => {
    return [
      ...(photos.interior ?? []),
      ...(photos.exterior ?? []),
      ...(photos.neighbourhood ?? []),
    ].map((p) => p.uri);
  };

  const submit = useCallback(async () => {
    try {
      setSubmitting(true);
      const input = buildInput();

      console.log(JSON.stringify(input));
      const created = await propertyService.createProperty(input);
      if (!created?.id) {
        throw new Error("Failed to create property");
      }
      const id = created.id;

      const uris = imageUris();
      if (uris.length > 0) {
        try {
          const base64s = await Promise.all(uris.map((u) => toBase64(u)));
          const filtered = base64s.filter(Boolean);
          if (filtered.length > 0) {
            await propertyService.uploadPropertyImages(id, filtered);
          }
        } catch (e) {
          console.log("Failed to upload photos:", e);
        }
      }

      toast.success("Property submitted");
      if (state.draftId) {
        await draftService.deleteDraft(state.draftId);
      }
      reset();
      router.replace("/(tabs)" as unknown as Href);
    } catch (e: any) {
      console.log("e", e);
      toast.error(e?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }, [buildInput, imageUris, reset]);

  const { handleSubmit, errors, isValid, resetForm } = useFormik({
    initialValues: { hasPhotos: hasAnyPhotos },
    enableReinitialize: true,
    validateOnMount: true,
    validationSchema: Yup.object({
      hasPhotos: Yup.boolean().oneOf([true], "Add at least one photo"),
    }),
    onSubmit: () => submit(),
  });

  return (
    <>
      <PostPropertyScaffold
        title="Step: 4 Photos"
        step={4}
        totalSteps={4}
        onBack={handleGoBack}
        bottom={
          <View className="flex-row items-center gap-3">
            <Pressable
              disabled={!hasAnyPhotos}
              onPress={saveDraft}
              className={cn(
                "flex-row items-center gap-2 px-4 h-[56px] rounded-[18px] border border-black/10 bg-white",
                !hasAnyPhotos && "opacity-50",
              )}
            >
              <DraftOrdersOutlineRounded
                size={22}
                color={!hasAnyPhotos ? "#9CA3AF" : "#111827"}
              />
              <CustomText
                size={14}
                className={cn(
                  "font-semibold",
                  !hasAnyPhotos ? "text-gray-400" : "text-black",
                )}
              >
                Save as draft
              </CustomText>
            </Pressable>

            <View className="flex-1">
              <CustomButton
                label={submitting ? "Submitting…" : "Submit →"}
                className="mb-0 rounded-[18px]"
                height={56}
                disabled={!isValid || submitting}
                onPress={() => handleSubmit()}
              />
            </View>
          </View>
        }
      >
        {!isValid ? (
          <CustomText className="text-red-500" size="md">
            {errors.hasPhotos}
          </CustomText>
        ) : null}
        <PhotoSection title="Interior photos" category="interior" />
        <PhotoSection title="Exterior photos" category="exterior" />
        <PhotoSection title="Neighbourhood photos" category="neighbourhood" />
      </PostPropertyScaffold>
    </>
  );
};

export default PhotosScreen;
