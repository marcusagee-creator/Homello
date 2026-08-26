import React, { useEffect } from "react";
import { Pressable, TextInput, View } from "react-native";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomDropDownList from "@/components/input/CustomDropDownList";
import CustomPhoneInput from "@/components/input/CustomPhoneInput";
import CustomInputWithIcon from "@/components/input/CustomInputWithIcon";
import PostPropertyScaffold from "./components/PostPropertyScaffold";
import { cn } from "@/utils/cn";
import { toast } from "@/utils/toast";
import LotInfoIcon from "@/assets/icons/listing/LotInfoIcon";
import {
  type PostPropertyType,
  usePostPropertyStore,
} from "@/store/usePostPropertyStore";
import BathOutlineIcon from "@/assets/icons/home/BathOutlineIcon";
import BedOutlineIcon from "@/assets/icons/home/BedOutlineIcon";
import LotOutlineIcon from "@/assets/icons/listing/LotOutlineIcon";
import YearBuiltOutlineIcon from "@/assets/icons/listing/YearBuiltOutlineIcon";
import USDIcon from "@/assets/icons/home/USDIcon";
import DoorOutlineIcon from "@/assets/icons/listing/DoorOutlineIcon";
import GarageIcon from "@/assets/icons/listing/GarageIcon";
import DraftOrdersOutlineRounded from "@/assets/icons/DraftOrdersOutlineRounded";
import { POST_PROPERTY_TYPE_CONFIG } from "@/config/filterConfig";
import { useSettingModal } from "@/contexts/model-settings";
import { draftService } from "@/lib/services/draftService";

const numberOptions = Array.from({ length: 11 }).map((_, i) => String(i));

const CURRENT_YEAR = new Date().getFullYear();
const yearOptions = Array.from({ length: CURRENT_YEAR - 1899 }).map((_, i) =>
  String(CURRENT_YEAR - i),
);

const iconColor = "#5B5B5B";

const BasicDetailsScreen = () => {
  const { draftId } = useLocalSearchParams<{ draftId?: string }>();
  const { openModal } = useSettingModal();
  const propertyType = usePostPropertyStore((s) => s.propertyType);
  const setPropertyType = usePostPropertyStore((s) => s.setPropertyType);
  const bedrooms = usePostPropertyStore((s) => s.bedrooms);
  const setBedrooms = usePostPropertyStore((s) => s.setBedrooms);
  const fullBaths = usePostPropertyStore((s) => s.fullBaths);
  const setFullBaths = usePostPropertyStore((s) => s.setFullBaths);
  const halfBaths = usePostPropertyStore((s) => s.halfBaths);
  const setHalfBaths = usePostPropertyStore((s) => s.setHalfBaths);
  const quarterBaths = usePostPropertyStore((s) => s.quarterBaths);
  const setQuarterBaths = usePostPropertyStore((s) => s.setQuarterBaths);
  const livingAreaSqft = usePostPropertyStore((s) => s.livingAreaSqft);
  const setLivingAreaSqft = usePostPropertyStore((s) => s.setLivingAreaSqft);
  const lotSizeAcres = usePostPropertyStore((s) => s.lotSizeAcres);
  const setLotSizeAcres = usePostPropertyStore((s) => s.setLotSizeAcres);
  const yearBuilt = usePostPropertyStore((s) => s.yearBuilt);
  const setYearBuilt = usePostPropertyStore((s) => s.setYearBuilt);
  const hoaDuesMonthly = usePostPropertyStore((s) => s.hoaDuesMonthly);
  const setHoaDuesMonthly = usePostPropertyStore((s) => s.setHoaDuesMonthly);
  const basementSqft = usePostPropertyStore((s) => s.basementSqft);
  const setBasementSqft = usePostPropertyStore((s) => s.setBasementSqft);
  const garageSqft = usePostPropertyStore((s) => s.garageSqft);
  const setGarageSqft = usePostPropertyStore((s) => s.setGarageSqft);
  const price = usePostPropertyStore((s) => s.price);
  const setPrice = usePostPropertyStore((s) => s.setPrice);
  const description = usePostPropertyStore((s) => s.description);
  const setDescription = usePostPropertyStore((s) => s.setDescription);
  const contactPhoneCountryCode = usePostPropertyStore(
    (s) => s.contactPhoneCountryCode,
  );
  const setContactPhoneCountryCode = usePostPropertyStore(
    (s) => s.setContactPhoneCountryCode,
  );
  const contactPhoneNumber = usePostPropertyStore((s) => s.contactPhoneNumber);
  const setContactPhoneNumber = usePostPropertyStore(
    (s) => s.setContactPhoneNumber,
  );

  const reset = usePostPropertyStore((s) => s.reset);
  const loadDraft = usePostPropertyStore((s) => s.loadDraft);

  useEffect(() => {
    const init = async () => {
      if (draftId) {
        const draft = await draftService.getDraftById(draftId);
        if (draft) {
          loadDraft(draft);
        }
      } else {
        // Only reset if we are coming in fresh without a draftId
        // This ensures a "New Posting" starts clean
        reset();
      }
    };
    init();
  }, [draftId]);

  const hasData = propertyType || price || description || contactPhoneNumber;

  const handleShowExit = () => {
    if (!hasData) {
      reset();
      router.back();
      return;
    }
    openModal("exitPropertyPostingModal", {
      onSaveDraft: async () => {
        const saved = await draftService.saveDraft(
          usePostPropertyStore.getState(),
        );
        usePostPropertyStore.getState().setDraftId(saved.draftId);
        toast.success("Saved as draft");
        router.replace("/(tabs)");
      },
      onExitWithoutSaving: () => {
        reset();
        router.replace("/(tabs)");
      },
    });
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
      propertyType: propertyType ?? "",
      bedrooms: bedrooms ?? "",
      fullBaths: fullBaths ?? "",
      halfBaths: halfBaths ?? "",
      quarterBaths: quarterBaths ?? "",
      livingAreaSqft: livingAreaSqft ?? "",
      lotSizeAcres: lotSizeAcres ?? "",
      yearBuilt: yearBuilt ?? "",
      hoaDuesMonthly: hoaDuesMonthly ?? "",
      basementSqft: basementSqft ?? "",
      garageSqft: garageSqft ?? "",
      price: price ?? "",
      description: description ?? "",
      contactPhoneCountryCode: contactPhoneCountryCode ?? "+1",
      contactPhoneNumber: contactPhoneNumber ?? "",
    },
    enableReinitialize: true,
    validateOnMount: true,
    validationSchema: Yup.object({
      propertyType: Yup.string().required("Select a property type"),
      bedrooms: Yup.string().required("Select bedrooms"),
      fullBaths: Yup.string().required("Select full baths"),
      halfBaths: Yup.string(),
      quarterBaths: Yup.string(),
      livingAreaSqft: Yup.string()
        .trim()
        .matches(/^[0-9,]+$/, "Enter a valid number")
        .required("Living area is required"),
      lotSizeAcres: Yup.string()
        .trim()
        .matches(/^[0-9,]*\.?[0-9]*$/, "Enter a valid number"),
      contactPhoneNumber: Yup.string()
        .trim()
        .matches(/^\d{10}$/, "Enter a valid phone number")
        .required("Phone number is required"),
      yearBuilt: Yup.string()
        .trim()
        .matches(/^\d{4}$|^$/, "Select year built"),
      hoaDuesMonthly: Yup.string()
        .trim()
        .matches(/^[0-9,]*$/, "Enter a valid number"),
      basementSqft: Yup.string()
        .trim()
        .matches(/^[0-9,]*$/, "Enter a valid number"),
      garageSqft: Yup.string()
        .trim()
        .matches(/^[0-9,]*$/, "Enter a valid number"),
      price: Yup.string()
        .trim()
        .matches(/^[0-9,]+$/, "Enter a valid number")
        .required("Price is required"),
    }),
    onSubmit: () => router.push("/post-property/location" as unknown as Href),
  });

  return (
    <PostPropertyScaffold
      title="Step: 1 Basic details"
      step={1}
      totalSteps={4}
      onBack={handleShowExit}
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
              router.dismiss();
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
              // disabled={isValid === true ? false : true}
              onPress={() => handleSubmit()}
            />
          </View>
        </View>
      }
    >
      <CustomText size={14} className="text-black font-semibold mb-3">
        Property type
      </CustomText>

      <View className="flex-row flex-wrap justify-between">
        {POST_PROPERTY_TYPE_CONFIG.map((t) => {
          const selected = propertyType === t.value;
          return (
            <Pressable
              key={t.value}
              onPress={() => {
                setPropertyType(t.value as PostPropertyType);
                setFieldValue("propertyType", t.value);
                setFieldTouched("propertyType", true);
              }}
              className={cn(
                "w-[48%] mb-3 py-5 px-4 rounded-[16px]  border items-center justify-center",
                selected ? "bg-primary border-primary" : "border-black/10",
              )}
            >
              <t.Icon color={selected ? "#FFFFFF" : "#6B7280"} size={32} />
              <CustomText
                size={14}
                className={cn(
                  "mt-2",
                  selected ? "text-white font-semibold" : "text-black/60",
                )}
              >
                {t.label}
              </CustomText>
            </Pressable>
          );
        })}
      </View>
      {touched.propertyType && errors.propertyType ? (
        <CustomText className="mt-1 text-red-500" size="md">
          {errors.propertyType}
        </CustomText>
      ) : null}

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Price
        </CustomText>
        <CustomInputWithIcon
          label="USD"
          value={values.price}
          onChangeValue={(v) => {
            setFieldValue("price", v);
            setPrice(v);
          }}
          onBlur={() => setFieldTouched("price", true)}
          placeholderNumber="i.e. 250,000"
          error={touched.price && errors.price ? errors.price : undefined}
          icon={<USDIcon size={18} color={iconColor} />}
        />
      </View>

      <View className="mt-3">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Bedrooms
        </CustomText>
        <CustomDropDownList
          options={numberOptions}
          value={bedrooms ?? undefined}
          placeholder="Number of bedrooms"
          onSelect={(v) => {
            setBedrooms(v);
            setFieldValue("bedrooms", v);
            setFieldTouched("bedrooms", true);
          }}
          error={
            touched.bedrooms && errors.bedrooms ? errors.bedrooms : undefined
          }
          renderSelectedLabel={(label) => (
            <View className="flex-row items-center">
              <BedOutlineIcon size={18} color={iconColor} />
              <CustomText
                className={cn("ml-3", label ? "text-black" : "text-black/60")}
                size="md"
              >
                {label || "Number of bedrooms"}
              </CustomText>
            </View>
          )}
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Full baths
        </CustomText>
        <CustomDropDownList
          options={numberOptions}
          value={fullBaths ?? undefined}
          placeholder="Number of bathrooms"
          onSelect={(v) => {
            setFullBaths(v);
            setFieldValue("fullBaths", v);
            setFieldTouched("fullBaths", true);
          }}
          renderSelectedLabel={(label) => (
            <View className="flex-row items-center">
              <BathOutlineIcon size={18} color={iconColor} />
              <CustomText
                className={cn("ml-3", label ? "text-black" : "text-black/60")}
                size="md"
              >
                {label || "Number of bathrooms"}
              </CustomText>
            </View>
          )}
          error={
            touched.fullBaths && errors.fullBaths ? errors.fullBaths : undefined
          }
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          1/2 Baths
        </CustomText>
        <CustomDropDownList
          options={numberOptions}
          value={halfBaths ?? undefined}
          placeholder="Number of bathrooms"
          onSelect={(v) => {
            setHalfBaths(v);
          }}
          renderSelectedLabel={(label) => (
            <View className="flex-row items-center">
              <BathOutlineIcon size={18} color={iconColor} />
              <CustomText
                className={cn("ml-3", label ? "text-black" : "text-black/60")}
                size="md"
              >
                {label || "Number of bathrooms"}
              </CustomText>
            </View>
          )}
          error={
            touched.halfBaths && errors.halfBaths ? errors.halfBaths : undefined
          }
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          1/4 Baths
        </CustomText>
        <CustomDropDownList
          options={numberOptions}
          value={quarterBaths ?? undefined}
          placeholder="Number of bathrooms"
          onSelect={(v) => {
            setQuarterBaths(v);
          }}
          renderSelectedLabel={(label) => (
            <View className="flex-row items-center">
              <BathOutlineIcon size={18} color={iconColor} />
              <CustomText
                className={cn("ml-3", label ? "text-black" : "text-black/60")}
                size="md"
              >
                {label || "Number of bathrooms"}
              </CustomText>
            </View>
          )}
          error={
            touched.quarterBaths && errors.quarterBaths
              ? errors.quarterBaths
              : undefined
          }
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Living area (sq ft)
        </CustomText>
        <CustomInputWithIcon
          label="sq ft"
          value={values.livingAreaSqft}
          onChangeValue={(v) => {
            setFieldValue("livingAreaSqft", v);
            setLivingAreaSqft(v);
          }}
          onBlur={() => setFieldTouched("livingAreaSqft", true)}
          placeholderNumber="i.e. 24,000"
          error={
            touched.livingAreaSqft && errors.livingAreaSqft
              ? errors.livingAreaSqft
              : undefined
          }
          icon={<LotInfoIcon size={18} color={iconColor} />}
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Lot size (acres)
        </CustomText>
        <CustomInputWithIcon
          label="acres"
          value={values.lotSizeAcres}
          onChangeValue={(v) => {
            setFieldValue("lotSizeAcres", v);
            setLotSizeAcres(v);
          }}
          onBlur={() => setFieldTouched("lotSizeAcres", true)}
          placeholderNumber="Lot size in acres"
          error={
            touched.lotSizeAcres && errors.lotSizeAcres
              ? errors.lotSizeAcres
              : undefined
          }
          icon={<LotOutlineIcon size={18} color={iconColor} />}
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Year built
        </CustomText>
        <CustomDropDownList
          options={yearOptions}
          value={yearBuilt ?? undefined}
          placeholder="Home built year"
          onSelect={(v) => {
            setYearBuilt(v);
            setFieldValue("yearBuilt", v);
            setFieldTouched("yearBuilt", true);
          }}
          error={
            touched.yearBuilt && errors.yearBuilt ? errors.yearBuilt : undefined
          }
          renderSelectedLabel={(label) => (
            <View className="flex-row items-center">
              <YearBuiltOutlineIcon size={18} color={iconColor} />
              <CustomText
                className={cn("ml-3", label ? "text-black" : "text-black/60")}
                size="md"
              >
                {label || "Home built year"}
              </CustomText>
            </View>
          )}
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          HOA Dues · per month
        </CustomText>
        <CustomInputWithIcon
          label="USD"
          value={values.hoaDuesMonthly}
          onChangeValue={(v) => {
            setFieldValue("hoaDuesMonthly", v);
            setHoaDuesMonthly(v);
          }}
          onBlur={() => setFieldTouched("hoaDuesMonthly", true)}
          placeholderNumber="Enter your monthly HOA dues here."
          error={
            touched.hoaDuesMonthly && errors.hoaDuesMonthly
              ? errors.hoaDuesMonthly
              : undefined
          }
          icon={<USDIcon size={18} color={iconColor} />}
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Basement sq. ft.
        </CustomText>
        <CustomInputWithIcon
          label="sq ft"
          value={values.basementSqft}
          onChangeValue={(v) => {
            setFieldValue("basementSqft", v);
            setBasementSqft(v);
          }}
          onBlur={() => setFieldTouched("basementSqft", true)}
          placeholderNumber="i.e. 4,000"
          error={
            touched.basementSqft && errors.basementSqft
              ? errors.basementSqft
              : undefined
          }
          icon={<DoorOutlineIcon size={18} color={iconColor} />}
        />
      </View>

      <View className="mt-4">
        <CustomText size={14} className="text-black font-semibold mb-2">
          Garage sq. ft.
        </CustomText>
        <CustomInputWithIcon
          label="sq ft"
          value={values.garageSqft}
          onChangeValue={(v) => {
            setFieldValue("garageSqft", v);
            setGarageSqft(v);
          }}
          onBlur={() => setFieldTouched("garageSqft", true)}
          placeholderNumber="i.e. 2,000"
          error={
            touched.garageSqft && errors.garageSqft
              ? errors.garageSqft
              : undefined
          }
          icon={<GarageIcon size={18} color={iconColor} />}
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

      <View className="mt-8">
        <CustomText size={20} className="text-black font-bold">
          Contact information
        </CustomText>
        <CustomText size={14} className="text-black/60 mt-2 leading-tight">
          Interested buyers will reach out via the email you registered with on
          Homello. Be sure to include your phone number in the listing as well.
        </CustomText>

        <View className="mt-5">
          <CustomText size={14} className="text-black font-semibold mb-2">
            Phone number
          </CustomText>
          <CustomPhoneInput
            value={values.contactPhoneNumber}
            onChangeValue={(v) => {
              setContactPhoneNumber(v);
              setFieldValue("contactPhoneNumber", v ?? "");
            }}
            countryCode={contactPhoneCountryCode}
            onChangeCountryCode={(v) => {
              setContactPhoneCountryCode(v);
              setFieldValue("contactPhoneCountryCode", v);
            }}
            onBlur={() => setFieldTouched("contactPhoneNumber", true)}
          />
          {touched.contactPhoneNumber && errors.contactPhoneNumber ? (
            <CustomText className="mt-2 text-red-500" size="md">
              {errors.contactPhoneNumber as string}
            </CustomText>
          ) : null}
        </View>
      </View>
    </PostPropertyScaffold>
  );
};

export default BasicDetailsScreen;
