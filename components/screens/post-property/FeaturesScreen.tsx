import React, { useMemo } from "react";
import { Pressable, TextInput, View } from "react-native";
import { router, type Href } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInputWithIcon from "@/components/input/CustomInputWithIcon";
import PostPropertyScaffold from "./components/PostPropertyScaffold";
import { cn } from "@/utils/cn";
import { toast } from "@/utils/toast";
import { usePostPropertyStore } from "@/store/usePostPropertyStore";
import { useSettingModal } from "@/contexts/model-settings";
import { draftService } from "@/lib/services/draftService";
import DraftOrdersOutlineRounded from "@/assets/icons/DraftOrdersOutlineRounded";
import RoomNumberIcon from "@/assets/icons/listing/RoomNumberIcon";

import ParkingIcon from "@/assets/icons/listing/ParkingIcon";
import StorieIcon from "@/assets/icons/listing/StorieIcon.tsx";

const FeatureChip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "w-[48%] mb-3 px-4 py-4 rounded-[16px] border flex-row items-center",
        selected ? "border-primary bg-primary/5" : "border-black/10 bg-white",
      )}
    >
      <View
        className={cn(
          "w-[18px] h-[18px] rounded-full border items-center justify-center",
          selected ? "border-primary bg-primary" : "border-black/20 bg-white",
        )}
      >
        <View
          className={cn(
            "w-[6px] h-[6px] rounded-full",
            selected ? "bg-white" : "bg-transparent",
          )}
        />
      </View>
      <CustomText size={14} className="ml-3 text-black">
        {label}
      </CustomText>
    </Pressable>
  );
};

import {
  APPLIANCES_OPTIONS,
  BASEMENT_OPTIONS,
  FLOOR_COVERING_OPTIONS,
  ROOMS_OPTIONS,
  INDOOR_FEATURES_OPTIONS,
  COOLING_TYPE_OPTIONS,
  HEATING_TYPE_OPTIONS,
  HEATING_FUEL_OPTIONS,
  BUILDING_AMENITIES_OPTIONS,
  ARCHITECTURAL_STYLE_OPTIONS,
  EXTERIOR_OPTIONS,
  OUTDOOR_AMENITIES_OPTIONS,
  ROOF_OPTIONS,
  VIEW_OPTIONS,
  PARKING_OPTIONS,
} from "@/config/featuresConfig";

const iconColor = "#5B5B5B";

const FeaturesScreen = () => {
  const { openModal } = useSettingModal();
  const features = usePostPropertyStore((s) => s.features);
  const toggleFeature = usePostPropertyStore((s) => s.toggleFeature);
  const numberOfRooms = usePostPropertyStore((s) => s.numberOfRooms);
  const setNumberOfRooms = usePostPropertyStore((s) => s.setNumberOfRooms);
  const numberOfStories = usePostPropertyStore((s) => s.numberOfStories);
  const setNumberOfStories = usePostPropertyStore((s) => s.setNumberOfStories);
  const numberOfParkingSpaces = usePostPropertyStore(
    (s) => s.numberOfParkingSpaces,
  );
  const setNumberOfParkingSpaces = usePostPropertyStore(
    (s) => s.setNumberOfParkingSpaces,
  );
  const description = usePostPropertyStore((s) => s.description);
  const setDescription = usePostPropertyStore((s) => s.setDescription);
  const reset = usePostPropertyStore((s) => s.reset);

  const hasData =
    numberOfRooms ||
    numberOfStories ||
    numberOfParkingSpaces ||
    description ||
    Object.values(features).some((f) => f && f.length > 0);

  const handleGoBack = () => {
    router.back();
  };

  const {
    values,
    errors,
    touched,
    handleSubmit,
    setFieldValue,
    setFieldTouched,
  } = useFormik({
    initialValues: {
      numberOfRooms: numberOfRooms ?? "",
      numberOfStories: numberOfStories ?? "",
      numberOfParkingSpaces: numberOfParkingSpaces ?? "",
      description: description ?? "",
    },
    enableReinitialize: true,
    validateOnMount: true,
    validationSchema: Yup.object({
      numberOfRooms: Yup.string()
        .trim()
        .matches(/^\d+$/, "Enter a valid number")
        .required("Number of rooms is required"),
      numberOfStories: Yup.string()
        .trim()
        .matches(/^\d*$|^$/, "Enter a valid number"),
      numberOfParkingSpaces: Yup.string()
        .trim()
        .matches(/^\d*$|^$/, "Enter a valid number"),
    }),
    onSubmit: () => router.push("/post-property/photos" as unknown as Href),
  });

  const appliances = useMemo(() => APPLIANCES_OPTIONS, []);
  const basement = useMemo(() => BASEMENT_OPTIONS, []);
  const floorCovering = useMemo(() => FLOOR_COVERING_OPTIONS, []);
  const rooms = useMemo(() => ROOMS_OPTIONS, []);
  const indoorFeatures = useMemo(() => INDOOR_FEATURES_OPTIONS, []);
  const coolingType = useMemo(() => COOLING_TYPE_OPTIONS, []);
  const heatingType = useMemo(() => HEATING_TYPE_OPTIONS, []);
  const heatingFuel = useMemo(() => HEATING_FUEL_OPTIONS, []);
  const buildingAmenities = useMemo(() => BUILDING_AMENITIES_OPTIONS, []);
  const architecturalStyle = useMemo(() => ARCHITECTURAL_STYLE_OPTIONS, []);
  const exterior = useMemo(() => EXTERIOR_OPTIONS, []);
  const outdoorAmenities = useMemo(() => OUTDOOR_AMENITIES_OPTIONS, []);
  const roof = useMemo(() => ROOF_OPTIONS, []);
  const view = useMemo(() => VIEW_OPTIONS, []);
  const parking = useMemo(() => PARKING_OPTIONS, []);

  const smallNumberOptions = useMemo(
    () => Array.from({ length: 11 }).map((_, i) => String(i)),
    [],
  );

  return (
    <PostPropertyScaffold
      title="Step: 3 Features"
      step={3}
      totalSteps={4}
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
              label="Next →"
              className="mb-0 rounded-[18px]"
              height={56}
              onPress={() => handleSubmit()}
            />
          </View>
        </View>
      }
    >
      <View>
        <CustomText size={18} className="text-black font-bold">
          Room details
        </CustomText>

        <View className="mt-5">
          <CustomText size={14} className="text-black/60 mb-3">
            Appliances
          </CustomText>
          <View className="flex-row flex-wrap justify-between">
            {appliances.map((label) => {
              const selected = (features.appliances ?? []).includes(label);
              return (
                <FeatureChip
                  key={`appliance-${label}`}
                  label={label}
                  selected={selected}
                  onPress={() => toggleFeature("appliances", label)}
                />
              );
            })}
          </View>
        </View>

        <View className="mt-2">
          <CustomText size={14} className="text-black/60 mb-3">
            Basement
          </CustomText>
          <View className="flex-row flex-wrap justify-between">
            {basement.map((label) => {
              const selected = (features.basement ?? []).includes(label);
              return (
                <FeatureChip
                  key={`basement-${label}`}
                  label={label}
                  selected={selected}
                  onPress={() => toggleFeature("basement", label)}
                />
              );
            })}
          </View>
        </View>

        <View className="mt-2">
          <CustomText size={14} className="text-black/60 mb-3">
            Floor Covering
          </CustomText>
          <View className="flex-row flex-wrap justify-between">
            {floorCovering.map((label) => {
              const selected = (features.floorCovering ?? []).includes(label);
              return (
                <FeatureChip
                  key={`floor-${label}`}
                  label={label}
                  selected={selected}
                  onPress={() => toggleFeature("floorCovering", label)}
                />
              );
            })}
          </View>
        </View>

        <View className="mt-2">
          <CustomText size={14} className="text-black/60 mb-3">
            Rooms
          </CustomText>
          <View className="flex-row flex-wrap justify-between">
            {rooms.map((label) => {
              const selected = (features.rooms ?? []).includes(label);
              return (
                <FeatureChip
                  key={`rooms-${label}`}
                  label={label}
                  selected={selected}
                  onPress={() => toggleFeature("rooms", label)}
                />
              );
            })}
          </View>
        </View>

        <View className="mt-6">
          <CustomText size={18} className="text-black font-bold">
            Indoor Features
          </CustomText>
          <View className="mt-4 flex-row flex-wrap justify-between">
            {indoorFeatures.map((label) => {
              const selected = (features.indoorFeatures ?? []).includes(label);
              return (
                <FeatureChip
                  key={`indoor-${label}`}
                  label={label}
                  selected={selected}
                  onPress={() => toggleFeature("indoorFeatures", label)}
                />
              );
            })}
          </View>
        </View>

        <View className="mt-6">
          <CustomText size={14} className="text-black font-semibold mb-2">
            Number of rooms
          </CustomText>
          <CustomInputWithIcon
            label=""
            showIcon={true}
            icon={<RoomNumberIcon size={18} color={iconColor} />}
            value={values.numberOfRooms}
            onChangeValue={(v) => {
              setFieldValue("numberOfRooms", v);
              setNumberOfRooms(v);
            }}
            onBlur={() => setFieldTouched("numberOfRooms", true)}
            placeholderNumber="Enter the number of rooms in your house"
            error={
              touched.numberOfRooms && errors.numberOfRooms
                ? errors.numberOfRooms
                : undefined
            }
          />
        </View>

        <View className="mt-8">
          <CustomText size={18} className="text-black font-bold">
            Utility details
          </CustomText>

          <View className="mt-5">
            <CustomText size={14} className="text-black/60 mb-3">
              Cooling Type
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {coolingType.map((label) => {
                const selected = (features.coolingType ?? []).includes(label);
                return (
                  <FeatureChip
                    key={`cooling-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("coolingType", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-2">
            <CustomText size={14} className="text-black/60 mb-3">
              Heating Type
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {heatingType.map((label) => {
                const selected = (features.heatingType ?? []).includes(label);
                return (
                  <FeatureChip
                    key={`heatingtype-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("heatingType", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-2">
            <CustomText size={14} className="text-black/60 mb-3">
              Heating Fuel
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {heatingFuel.map((label) => {
                const selected = (features.heatingFuel ?? []).includes(label);
                return (
                  <FeatureChip
                    key={`heatingfuel-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("heatingFuel", label)}
                  />
                );
              })}
            </View>
          </View>
        </View>

        <View className="mt-8">
          <CustomText size={18} className="text-black font-bold">
            Building details
          </CustomText>

          <View className="mt-5">
            <CustomText size={14} className="text-black/60 mb-3">
              Building Amenities
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {buildingAmenities.map((label) => {
                const selected = (features.buildingAmenities ?? []).includes(
                  label,
                );
                return (
                  <FeatureChip
                    key={`amenity-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("buildingAmenities", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-2">
            <CustomText size={14} className="text-black/60 mb-3">
              Architectural Style
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {architecturalStyle.map((label) => {
                const selected = (features.architecturalStyle ?? []).includes(
                  label,
                );
                return (
                  <FeatureChip
                    key={`style-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("architecturalStyle", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-2">
            <CustomText size={14} className="text-black/60 mb-3">
              Exterior
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {exterior.map((label) => {
                const selected = (features.exterior ?? []).includes(label);
                return (
                  <FeatureChip
                    key={`exterior-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("exterior", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-2">
            <CustomText size={14} className="text-black/60 mb-3">
              Outdoor Amenities
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {outdoorAmenities.map((label) => {
                const selected = (features.outdoorAmenities ?? []).includes(
                  label,
                );
                return (
                  <FeatureChip
                    key={`outdoor-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("outdoorAmenities", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-6">
            <CustomText size={14} className="text-black font-semibold mb-2">
              No. of Stories
            </CustomText>
            <CustomInputWithIcon
              label=""
              showIcon={true}
              icon={<StorieIcon size={18} color={iconColor} />}
              value={values.numberOfStories}
              onChangeValue={(v) => {
                setFieldValue("numberOfStories", v);
                setNumberOfStories(v);
              }}
              onBlur={() => setFieldTouched("numberOfStories", true)}
              placeholderNumber="Number of stories"
              error={
                touched.numberOfStories && errors.numberOfStories
                  ? errors.numberOfStories
                  : undefined
              }
            />
          </View>

          <View className="mt-4">
            <CustomText size={14} className="text-black font-semibold mb-2">
              No. of Parking Spaces
            </CustomText>
            <CustomInputWithIcon
              label=""
              showIcon={true}
              icon={<ParkingIcon size={18} color={iconColor} />}
              value={values.numberOfParkingSpaces}
              onChangeValue={(v) => {
                setFieldValue("numberOfParkingSpaces", v);
                setNumberOfParkingSpaces(v);
              }}
              onBlur={() => setFieldTouched("numberOfParkingSpaces", true)}
              placeholderNumber="Number of parking spaces"
              error={
                touched.numberOfParkingSpaces && errors.numberOfParkingSpaces
                  ? errors.numberOfParkingSpaces
                  : undefined
              }
            />
          </View>

          <View className="mt-4">
            <CustomText size={14} className="text-black font-semibold mb-2">
              Describe your home
            </CustomText>
            <View className="min-h-[120px] rounded-[20px] border border-black/10 bg-white px-4 py-4">
              <TextInput
                value={values.description}
                onChangeText={(v) => {
                  setFieldValue("description", v);
                  setDescription(v);
                }}
                placeholder="Here's a chance to grab a 3 bedroom 3 bath home in a quiet well maintained"
                placeholderTextColor="#9CA3AF"
                className="text-black"
                multiline
                textAlignVertical="top"
              />
            </View>
          </View>

          <View className="mt-6">
            <CustomText size={14} className="text-black/60 mb-3">
              Roof
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {roof.map((label) => {
                const selected = (features.roof ?? []).includes(label);
                return (
                  <FeatureChip
                    key={`roof-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("roof", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-2">
            <CustomText size={14} className="text-black/60 mb-3">
              View
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {view.map((label) => {
                const selected = (features.view ?? []).includes(label);
                return (
                  <FeatureChip
                    key={`view-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("view", label)}
                  />
                );
              })}
            </View>
          </View>

          <View className="mt-2">
            <CustomText size={14} className="text-black/60 mb-3">
              Parking
            </CustomText>
            <View className="flex-row flex-wrap justify-between">
              {parking.map((label) => {
                const selected = (features.parking ?? []).includes(label);
                return (
                  <FeatureChip
                    key={`parking-${label}`}
                    label={label}
                    selected={selected}
                    onPress={() => toggleFeature("parking", label)}
                  />
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </PostPropertyScaffold>
  );
};

export default FeaturesScreen;
