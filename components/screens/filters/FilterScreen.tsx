import React, { useState } from "react";
import { View, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import useInsets from "@/hooks/useInsets";
import CustomText from "@/components/text/CustomText";
import PriceRangeFilter from "./components/PriceRangeFilter";
import FilterAccordion from "./components/FilterAccordion";
import KeywordTagInput from "./components/KeywordTagInput";
import PropertyTypeGrid from "./components/PropertyTypeGrid";
import NumberSelector from "./components/NumberSelector";
import TagGroup from "./components/TagGroup";
import DropdownRangeSelector from "./components/DropdownRangeSelector";
import { StatusBar } from "expo-status-bar";
import { useSearchFiltersStore } from "@/store/useSearchFiltersStore";
import type { BudgetRange } from "@/components/screens/tabs/search/SearchScreen";
import {
  KEYWORD_SUGGESTIONS,
  SQUARE_FEET_MIN_OPTIONS,
  SQUARE_FEET_MAX_OPTIONS,
  LOT_SIZE_MIN_OPTIONS,
  LOT_SIZE_MAX_OPTIONS,
  HOME_AGE_MIN_OPTIONS,
  HOME_AGE_MAX_OPTIONS,
  ROOM_MIN_OPTIONS,
  ROOM_MAX_OPTIONS,
  GARAGE_MIN_OPTIONS,
  GARAGE_MAX_OPTIONS,
  STORY_MIN_OPTIONS,
  STORY_MAX_OPTIONS,
  VIEW_OPTIONS,
  togglePropertySubTypeCategory,
} from "@/config/filterConfig";

const FilterScreen = () => {
  const { top, bottom } = useInsets();
  const filters = useSearchFiltersStore((s) => s.filters);
  const setFilters = useSearchFiltersStore((s) => s.setFilters);

  const resetFilters = useSearchFiltersStore((s) => s.resetFilters);

  const reverseParseDropdownValue = (
    v: number | null,
    noValueLabel: string,
  ): string => {
    if (v === null || v === -1) return noValueLabel;
    return v.toString();
  };

  // State for filters initialized from global store
  const [minPrice, setMinPrice] = useState(
    filters.budget?.minPrice !== undefined && filters.budget?.minPrice !== -1
      ? filters.budget.minPrice
      : 0,
  );
  const [maxPrice, setMaxPrice] = useState(
    filters.budget?.maxPrice !== undefined && filters.budget?.maxPrice !== -1
      ? filters.budget.maxPrice
      : 1000000,
  );
  const [propertySubtypes, setPropertySubtypes] = useState<string[]>(
    filters.propertySubType ?? [],
  );
  const [keywordSearch, setKeywordSearch] = useState<string>("");
  const [selectedKeywordTags, setSelectedKeywordTags] = useState<string[]>(
    filters.keywords ?? [],
  );

  // Rooms
  const [bedsMin, setBedsMin] = useState(
    reverseParseDropdownValue(filters.bedsMin ?? null, "No Min"),
  );
  const [bedsMax, setBedsMax] = useState(
    reverseParseDropdownValue(filters.bedsMax ?? null, "No Max"),
  );
  const [bathsMin, setBathsMin] = useState(
    reverseParseDropdownValue(filters.bathsMin ?? null, "No Min"),
  );
  const [bathsMax, setBathsMax] = useState(
    reverseParseDropdownValue(filters.bathsMax ?? null, "No Max"),
  );

  // Home Details
  const [sqftMin, setSqftMin] = useState(
    reverseParseDropdownValue(filters.livingAreaMin ?? null, "No Min"),
  );
  const [sqftMax, setSqftMax] = useState(
    reverseParseDropdownValue(filters.livingAreaMax ?? null, "No Max"),
  );
  const [lotSizeMin, setLotSizeMin] = useState(
    reverseParseDropdownValue(filters.lotSizeMin ?? null, "No Min"),
  );
  const [lotSizeMax, setLotSizeMax] = useState(
    reverseParseDropdownValue(filters.lotSizeMax ?? null, "No Max"),
  );
  const [homeAgeMin, setHomeAgeMin] = useState(
    reverseParseDropdownValue(filters.homeAgeMin ?? null, "No Min"),
  );
  const [homeAgeMax, setHomeAgeMax] = useState(
    reverseParseDropdownValue(filters.homeAgeMax ?? null, "No Max"),
  );
  const [garageMin, setGarageMin] = useState(
    reverseParseDropdownValue(filters.parkingMin ?? null, "No Min"),
  );
  const [garageMax, setGarageMax] = useState(
    reverseParseDropdownValue(filters.parkingMax ?? null, "No Max"),
  );
  const [storiesMin, setStoriesMin] = useState(
    reverseParseDropdownValue(filters.storiesMin ?? null, "No Min"),
  );
  const [storiesMax, setStoriesMax] = useState(
    reverseParseDropdownValue(filters.storiesMax ?? null, "No Max"),
  );

  // Features
  const [viewFeature, setViewFeature] = useState<string | null>(
    filters.viewType ?? null,
  );

  const keywordSuggestions = KEYWORD_SUGGESTIONS;
  const normalizeTag = (tag: string) => tag.trim().replace(/\s+/g, " ");
  const isSameTag = (a: string, b: string) =>
    normalizeTag(a).toLowerCase() === normalizeTag(b).toLowerCase();

  const addKeywordTag = (raw: string) => {
    const tag = normalizeTag(raw);
    if (!tag) return;
    if (selectedKeywordTags.some((t) => isSameTag(t, tag))) {
      setKeywordSearch("");
      return;
    }
    setSelectedKeywordTags((prev) => [...prev, tag]);
    setKeywordSearch("");
  };

  const removeKeywordTag = (raw: string) => {
    setSelectedKeywordTags((prev) => prev.filter((t) => !isSameTag(t, raw)));
  };

  const handleReset = () => {
    resetFilters();
    setMinPrice(0);
    setMaxPrice(1000000);
    setPropertySubtypes([]);
    setKeywordSearch("");
    setSelectedKeywordTags([]);
    setBedsMin("No Min");
    setBedsMax("No Max");
    setBathsMin("No Min");
    setBathsMax("No Max");
    setSqftMin("No Min");
    setSqftMax("No Max");
    setLotSizeMin("No Min");
    setLotSizeMax("No Max");
    setHomeAgeMin("No Min");
    setHomeAgeMax("No Max");
    setGarageMin("No Min");
    setGarageMax("No Max");
    setStoriesMin("No Min");
    setStoriesMax("No Max");
    setViewFeature(null);
  };

  const handleApplyFilters = () => {
    const isMinAny = minPrice <= 0;
    const isMaxAny = maxPrice >= 1000000;

    const budget: BudgetRange =
      isMinAny && isMaxAny
        ? { label: "Any", minPrice: -1, maxPrice: -1 }
        : {
            label: `$${minPrice.toLocaleString()} - $${maxPrice.toLocaleString()}`,
            minPrice: isMinAny ? -1 : minPrice,
            maxPrice: isMaxAny ? -1 : maxPrice,
          };

    const parseDropdownValue = (v: string | number): number | null => {
      if (typeof v === "number") return v;
      if (v === "No Min" || v === "No Max" || v === "Any") return null;
      const n = parseInt(v.replace("+", "").replace(",", ""), 10);
      return isNaN(n) ? null : n;
    };

    setFilters((prev) => ({
      ...prev,
      budget,
      bedsMin: parseDropdownValue(bedsMin),
      bedsMax: parseDropdownValue(bedsMax),
      bathsMin: parseDropdownValue(bathsMin),
      bathsMax: parseDropdownValue(bathsMax),
      propertySubType: propertySubtypes.map((t) => t.replace(/\s+/g, "")),
      lotSizeMin: parseDropdownValue(lotSizeMin),
      lotSizeMax: parseDropdownValue(lotSizeMax),
      livingAreaMin: parseDropdownValue(sqftMin),
      livingAreaMax: parseDropdownValue(sqftMax),
      homeAgeMin: parseDropdownValue(homeAgeMin),
      homeAgeMax: parseDropdownValue(homeAgeMax),
      parkingMin: parseDropdownValue(garageMin),
      parkingMax: parseDropdownValue(garageMax),
      storiesMin: parseDropdownValue(storiesMin),
      storiesMax: parseDropdownValue(storiesMax),
      keywords: selectedKeywordTags,
      viewType: viewFeature,
    }));

    router.back();
  };

  const filteredKeywordSuggestions = keywordSuggestions
    .filter((opt) => !selectedKeywordTags.some((t) => isSameTag(t, opt)))
    .filter((opt) => {
      const q = normalizeTag(keywordSearch);
      if (!q) return true;
      return opt.toLowerCase().includes(q.toLowerCase());
    });

  const selectedViewLabel = VIEW_OPTIONS.find(
    (o) => o.value === viewFeature,
  )?.label;

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-white">
      <StatusBar style="dark" />
      {/* Header */}
      <View className="flex-row items-center px-4 py-4 border-b border-gray-200">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full border border-gray-200 items-center justify-center mr-4"
        >
          <Ionicons name="chevron-back" size={20} color="black" />
        </Pressable>
        <CustomText className="text-2xl font-semibold">Filters</CustomText>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        <PriceRangeFilter
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={setMinPrice}
          onMaxPriceChange={setMaxPrice}
        />

        <FilterAccordion
          className="border-t mt-5"
          title="Property type"
        >
          <PropertyTypeGrid
            selectedSubtypes={propertySubtypes}
            onToggle={(category) =>
              setPropertySubtypes((prev) =>
                togglePropertySubTypeCategory(category, prev),
              )
            }
          />
        </FilterAccordion>

        <FilterAccordion
          childrenClassName="px-0"
          title="Rooms"
        >
          <DropdownRangeSelector
            label="Bedrooms"
            minOptions={ROOM_MIN_OPTIONS}
            maxOptions={ROOM_MAX_OPTIONS}
            selectedMin={bedsMin}
            selectedMax={bedsMax}
            onMinSelect={setBedsMin}
            onMaxSelect={setBedsMax}
            className="px-4"
          />
          <DropdownRangeSelector
            label="Bathrooms"
            minOptions={ROOM_MIN_OPTIONS}
            maxOptions={ROOM_MAX_OPTIONS}
            selectedMin={bathsMin}
            selectedMax={bathsMax}
            onMinSelect={setBathsMin}
            onMaxSelect={setBathsMax}
            className="px-4"
          />
        </FilterAccordion>

        <FilterAccordion
          childrenClassName="px-0"
          title="Home details"
        >
          <DropdownRangeSelector
            label="Square feet"
            minOptions={SQUARE_FEET_MIN_OPTIONS}
            maxOptions={SQUARE_FEET_MAX_OPTIONS}
            selectedMin={sqftMin}
            selectedMax={sqftMax}
            onMinSelect={setSqftMin}
            onMaxSelect={setSqftMax}
            suffix="sqft"
            className="px-4"
          />
          <DropdownRangeSelector
            label="Lot size"
            minOptions={LOT_SIZE_MIN_OPTIONS}
            maxOptions={LOT_SIZE_MAX_OPTIONS}
            selectedMin={lotSizeMin}
            selectedMax={lotSizeMax}
            onMinSelect={setLotSizeMin}
            onMaxSelect={setLotSizeMax}
            suffix="sqft"
            className="px-4"
          />
          <DropdownRangeSelector
            label="Home age"
            minOptions={HOME_AGE_MIN_OPTIONS}
            maxOptions={HOME_AGE_MAX_OPTIONS}
            selectedMin={homeAgeMin}
            selectedMax={homeAgeMax}
            onMinSelect={setHomeAgeMin}
            onMaxSelect={setHomeAgeMax}
            suffix=" years"
            className="px-4"
          />
          <DropdownRangeSelector
            label="Garage"
            minOptions={GARAGE_MIN_OPTIONS}
            maxOptions={GARAGE_MAX_OPTIONS}
            selectedMin={garageMin}
            selectedMax={garageMax}
            onMinSelect={setGarageMin}
            onMaxSelect={setGarageMax}
            className="px-4"
          />
          <DropdownRangeSelector
            label="Stories"
            minOptions={STORY_MIN_OPTIONS}
            maxOptions={STORY_MAX_OPTIONS}
            selectedMin={storiesMin}
            selectedMax={storiesMax}
            onMinSelect={setStoriesMin}
            onMaxSelect={setStoriesMax}
            className="px-4"
          />
        </FilterAccordion>

        <FilterAccordion
          childrenClassName="px-0"
          title="Keyword search"
        >
          <View className="gap-3">
            <View className=" px-4">
              <KeywordTagInput
                value={keywordSearch}
                onChangeText={setKeywordSearch}
                selectedTags={selectedKeywordTags}
                onRemoveTag={removeKeywordTag}
                onSubmitTag={addKeywordTag}
              />
            </View>
            <View className="flex-row flex-wrap gap-2 px-4">
              {filteredKeywordSuggestions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => addKeywordTag(option)}
                  className="flex-row items-center gap-1.5 px-4 py-2 h-[50px] rounded-[16px] border border-black/10 bg-white"
                >
                  <Ionicons name="add" size={18} color="#6B7280" />
                  <CustomText className=" text-black/60">{option}</CustomText>
                </Pressable>
              ))}
            </View>
          </View>
        </FilterAccordion>

        <FilterAccordion
          className="border-b-white"
          title="Views"
        >
          <TagGroup
            options={VIEW_OPTIONS.map((o) => o.label)}
            selectedTags={selectedViewLabel ? [selectedViewLabel] : []}
            onToggle={(label) => {
              const value =
                VIEW_OPTIONS.find((o) => o.label === label)?.value ?? label;
              setViewFeature((prev) => (prev === value ? null : value));
            }}
          />
        </FilterAccordion>
      </ScrollView>

      {/* Footer */}
      <View
        style={{ paddingBottom: bottom + 10 }}
        className="flex-row justify-around px-4 pt-5 border-t border-gray-200 bg-white"
      >
        <Pressable
          onPress={handleReset}
          className="flex-1 items-center py-5 mr-2 border border-gray-200 rounded-[16px]"
        >
          <CustomText className="text-base font-semibold text-gray-700">
            Reset
          </CustomText>
        </Pressable>
        <Pressable
          onPress={handleApplyFilters}
          className="flex-1 items-center py-5 ml-2 bg-primary rounded-[16px]"
        >
          <CustomText className="text-base font-semibold text-white">
            Apply filters
          </CustomText>
        </Pressable>
      </View>
    </View>
  );
};

export default FilterScreen;
