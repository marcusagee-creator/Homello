import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, Pressable, ScrollView, type LayoutChangeEvent } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import CustomText from "@/components/text/CustomText";
import SwipeIcon from "@/assets/icons/home/SwipeIcon";
import ListIcon from "@/assets/icons/home/ListIcon";
import { cn } from "@/utils/cn";
import FilterButton from "./FilterButton";
import FilterIcon from "@/assets/icons/home/FilterIcon";
import BudgetIcon from "@/assets/icons/home/BudgetIcon";
import BedIcon from "@/assets/icons/home/BedIcon";
import BathIcon from "@/assets/icons/home/BathIcon";
import type { BudgetRange, SearchFilters, SortOption } from "../SearchScreen";
import TypeIcon from "@/assets/icons/home/TypeIcon";
import { router } from "expo-router";
import {
  BUDGET_RANGES,
  COUNT_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  PROPERTY_SUBTYPE_CONFIG,
  getSelectedPropertySubTypeCategories,
  togglePropertySubTypeCategory,
  type FilterKey,
} from "@/config/filterConfig";
import SearchLocationInput, {
  type ViewMode,
  type LocationData,
} from "./SearchLocationInput";

interface SearchHeaderProps {
    view: ViewMode;
    setView: (next: ViewMode | ((prev: ViewMode) => ViewMode)) => void;
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    isFocused: boolean;
    setIsFocused: (b: boolean) => void;
    filters: SearchFilters;
    setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
    resultCount: number;
    onLocationSelect?: (data: LocationData) => void;
    onClear?: () => void;
    /** Sheet snap index; filters hide with header bg between mid (1) and full (2). */
    animatedSheetIndex?: SharedValue<number>;
    /** Stable expanded header content height (search + filters), for sheet snap. */
    onExpandedHeightChange?: (height: number) => void;
}

const SearchHeader: React.FC<SearchHeaderProps> = ({
  view,
  setView,
  searchQuery,
  setSearchQuery,
  isFocused,
  setIsFocused,
  filters,
  setFilters,
  resultCount,
  onLocationSelect,
  onClear,
  animatedSheetIndex,
  onExpandedHeightChange,
}) => {

  const [openKey, setOpenKey] = useState<FilterKey | null>(null);
  const [headerHeight, setHeaderHeight] = useState<number>(0);
  const [resultsHeaderHeight, setResultsHeaderHeight] = useState<number>(0);
  const [searchSectionHeight, setSearchSectionHeight] = useState(0);
  const [filtersSectionHeight, setFiltersSectionHeight] = useState(0);
  const [filtersInteractive, setFiltersInteractive] = useState(
    () => animatedSheetIndex == null,
  );
  const filtersHeightSV = useSharedValue(0);
  const collapseFilters = animatedSheetIndex != null;

  const onLayoutSearch = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setSearchSectionHeight((prev) => (prev === height ? prev : height));
  };

  const onLayoutFilters = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    if (height <= 0) return;
    setFiltersSectionHeight((prev) => (height > prev ? height : prev));
    if (height > filtersHeightSV.value) {
      filtersHeightSV.value = height;
    }
  };

  const onLayoutResultsHeader = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setResultsHeaderHeight(height);
  };

  const closeDropdown = useCallback(() => setOpenKey(null), []);

  useEffect(() => {
    setHeaderHeight(searchSectionHeight + filtersSectionHeight);
  }, [searchSectionHeight, filtersSectionHeight]);

  useEffect(() => {
    if (!onExpandedHeightChange) return;
    const filtersH = view === "swipe" ? 0 : filtersSectionHeight;
    const total = searchSectionHeight + filtersH;
    if (total > 0) onExpandedHeightChange(total);
  }, [
    onExpandedHeightChange,
    searchSectionHeight,
    filtersSectionHeight,
    view,
  ]);

  useAnimatedReaction(
    () => animatedSheetIndex?.value ?? 2,
    (index, previous) => {
      const interactive = index > 1.15;
      if (previous === null || (previous > 1.15) !== interactive) {
        runOnJS(setFiltersInteractive)(interactive);
      }
      if (index < 1.35 && (previous === null || previous >= 1.35)) {
        runOnJS(closeDropdown)();
      }
    },
    [animatedSheetIndex, closeDropdown],
  );

  const filtersRowStyle = useAnimatedStyle(() => {
    if (!animatedSheetIndex) {
      return { opacity: 1 };
    }
    const progress = interpolate(
      animatedSheetIndex.value,
      [1, 2],
      [0, 1],
      Extrapolation.CLAMP,
    );
    const measured = filtersHeightSV.value;
    // Until measured, keep auto height so onLayout can run once (hidden via opacity).
    if (measured <= 0) {
      return { opacity: progress };
    }
    return {
      opacity: progress,
      height: measured * progress,
      overflow: "hidden" as const,
    };
  });

  const clearFilter = (key: FilterKey) => {
    setFilters((prev) => {
      if (key === "sort") return { ...prev, sort: "relevance" };
      if (key === "status") return { ...prev, status: null };
      if (key === "beds")
        return { ...prev, beds: null, bedsMin: null, bedsMax: null };
      if (key === "baths")
        return { ...prev, baths: null, bathsMin: null, bathsMax: null };
      if (key === "rooms")
        return { ...prev, rooms: null, roomsMin: null, roomsMax: null };
      if (key === "type") return { ...prev, propertySubType: [] };
      return { ...prev, [key]: null } as SearchFilters;
    });
    closeDropdown();
  };

  const sortLabel = useMemo(
    () => SORT_OPTIONS.find((s) => s.value === filters.sort)?.label ?? "Sort",
    [filters.sort],
  );

  const hasMoreFilters = useMemo(() => {
    return (
      (filters.lotSizeMin !== null && filters.lotSizeMin !== -1) ||
      (filters.lotSizeMax !== null && filters.lotSizeMax !== -1) ||
      (filters.livingAreaMin !== null && filters.livingAreaMin !== -1) ||
      (filters.livingAreaMax !== null && filters.livingAreaMax !== -1) ||
      (filters.homeAgeMin !== null && filters.homeAgeMin !== -1) ||
      (filters.homeAgeMax !== null && filters.homeAgeMax !== -1) ||
      (filters.parkingMin !== null && filters.parkingMin !== -1) ||
      (filters.storiesMin !== null && filters.storiesMin !== -1) ||
      (filters.keywords && filters.keywords.length > 0) ||
      !!filters.viewType
    );
  }, [filters]);

  return (
    <View>
      <View
        onLayout={onLayoutSearch}
        className={cn(" pt-5", view === "swipe" ? " pb-0" : "", "")}
      >
        <View className="px-5 z-[100] relative flex-row justify-between items-center gap-3">
          <View className="flex-1">
            <SearchLocationInput
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isFocused={isFocused}
              setIsFocused={setIsFocused}
              onLocationSelect={onLocationSelect}
              onClear={onClear}
            />
          </View>
          <Pressable
            onPress={() => {
              setView((prev) => (prev === "swipe" ? "list" : "swipe"));
            }}
            className="p-3 h-14 w-14 items-center justify-start rounded-full bg-[#0047FF]"
          >
            {view === "swipe" ? (
              <SwipeIcon size={24} color="#FFFFFF" />
            ) : (
              <ListIcon size={24} color="#FFFFFF" />
            )}
          </Pressable>
        </View>
      </View>

      <Animated.View
        pointerEvents={
          collapseFilters && !filtersInteractive ? "none" : "auto"
        }
        style={filtersRowStyle}
      >
        <View
          onLayout={onLayoutFilters}
          className="z-[50] relative overflow-visible py-5"
        >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            gap: 10,
          }}
          contentContainerClassName="px-5"
        >
          <FilterButton
            label="More filters"
            isActive={hasMoreFilters}
            icon={
              <FilterIcon
                size={24}
                color={hasMoreFilters ? "#FFFFFF" : "#606060"}
              />
            }
            hasDropdown={false}
            onPress={() => {
              router.navigate("/filters");
            }}
          />
          <FilterButton
            label={
              filters.status
                ? STATUS_OPTIONS.find((s) => s.value === filters.status)
                    ?.label?.trim() ?? "Status"
                : "Status"
            }
            isActive={!!filters.status}
            isOpen={openKey === "status"}
            onClear={
              filters.status ? () => clearFilter("status") : undefined
            }
            onOpenChange={(open) => setOpenKey(open ? "status" : null)}
            dropdownWidth={180}
            dropdownOptions={[
              { label: "Any", value: null },
              ...STATUS_OPTIONS,
            ]}
            dropdownSelectedLabel={
              filters.status
                ? STATUS_OPTIONS.find((s) => s.value === filters.status)
                    ?.label?.trim() ?? filters.status
                : "Any"
            }
            onSelectOption={(v: string | null, meta) => {
              setFilters((prev) => ({ ...prev, status: v }));
              if (meta?.source !== "snap") closeDropdown();
            }}
            headerHeight={headerHeight}
          />
          <FilterButton
            label={
              filters.budget && filters.budget.minPrice !== -1
                ? filters.budget.label
                : "Budget"
            }
            isActive={!!(filters.budget && filters.budget.minPrice !== -1)}
            isOpen={openKey === "budget"}
            onClear={filters.budget ? () => clearFilter("budget") : undefined}
            onOpenChange={(open) => setOpenKey(open ? "budget" : null)}
            dropdownWidth={180}
            dropdownOptions={BUDGET_RANGES.map((r) => ({
              label: r.label,
              value: r,
            }))}
            dropdownSelectedLabel={
              filters.budget
                ? filters.budget.minPrice === -1
                  ? "Any"
                  : filters.budget.label
                : "Any"
            }
            onSelectOption={(v: BudgetRange, meta) => {
              setFilters((prev) => ({ ...prev, budget: v }));
              if (meta?.source !== "snap") closeDropdown();
            }}
            icon={
              <BudgetIcon
                size={24}
                color={
                  filters.budget && filters.budget.minPrice !== -1
                    ? "#FFFFFF"
                    : "#606060"
                }
              />
            }
            headerHeight={headerHeight}
          />
          <FilterButton
            label={
              filters.bedsMin !== null && filters.bedsMin !== -1
                ? filters.bedsMax !== null && filters.bedsMax !== -1
                  ? `${filters.bedsMin}-${filters.bedsMax}`
                  : `${filters.bedsMin}+`
                : filters.bedsMax !== null && filters.bedsMax !== -1
                  ? `Max ${filters.bedsMax}`
                  : "Beds"
            }
            isActive={
              (filters.bedsMin !== null && filters.bedsMin !== -1) ||
              (filters.bedsMax !== null && filters.bedsMax !== -1)
            }
            isOpen={openKey === "beds"}
            onClear={
              filters.bedsMin || filters.bedsMax
                ? () => clearFilter("beds")
                : undefined
            }
            onOpenChange={(open) => setOpenKey(open ? "beds" : null)}
            dropdownWidth={80}
            dropdownOptions={COUNT_OPTIONS.map((n) => ({
              label: n === -1 ? "Any" : String(n),
              value: n,
            }))}
            dropdownSelectedLabel={
              filters.bedsMax !== null && filters.bedsMax !== -1
                ? String(filters.bedsMax)
                : "Any"
            }
            onSelectOption={(v: number, meta) => {
              setFilters((prev) => ({
                ...prev,
                beds: null,
                bedsMin: null,
                bedsMax: v === -1 ? null : v,
              }));
              if (meta?.source !== "snap") closeDropdown();
            }}
            icon={
              <BedIcon
                size={24}
                color={
                  (filters.bedsMin !== null && filters.bedsMin !== -1) ||
                    (filters.bedsMax !== null && filters.bedsMax !== -1)
                    ? "#FFFFFF"
                    : "#606060"
                }
              />
            }
            headerHeight={headerHeight}
          />
          <FilterButton
            label={
              filters.bathsMin !== null && filters.bathsMin !== -1
                ? filters.bathsMax !== null && filters.bathsMax !== -1
                  ? `${filters.bathsMin}-${filters.bathsMax}`
                  : `${filters.bathsMin}+`
                : filters.bathsMax !== null && filters.bathsMax !== -1
                  ? `Max ${filters.bathsMax}`
                  : "Baths"
            }
            isActive={
              (filters.bathsMin !== null && filters.bathsMin !== -1) ||
              (filters.bathsMax !== null && filters.bathsMax !== -1)
            }
            isOpen={openKey === "baths"}
            onClear={
              filters.bathsMin || filters.bathsMax
                ? () => clearFilter("baths")
                : undefined
            }
            onOpenChange={(open) => setOpenKey(open ? "baths" : null)}
            dropdownWidth={80}
            dropdownOptions={COUNT_OPTIONS.map((n) => ({
              label: n === -1 ? "Any" : String(n),
              value: n,
            }))}
            dropdownSelectedLabel={
              filters.bathsMax !== null && filters.bathsMax !== -1
                ? String(filters.bathsMax)
                : "Any"
            }
            onSelectOption={(v: number, meta) => {
              setFilters((prev) => ({
                ...prev,
                baths: null,
                bathsMin: null,
                bathsMax: v === -1 ? null : v,
              }));
              if (meta?.source !== "snap") closeDropdown();
            }}
            icon={
              <BathIcon
                size={24}
                color={
                  (filters.bathsMin !== null && filters.bathsMin !== -1) ||
                    (filters.bathsMax !== null && filters.bathsMax !== -1)
                    ? "#FFFFFF"
                    : "#606060"
                }
              />
            }
            headerHeight={headerHeight}
          />
          <FilterButton
            label={
              filters.roomsMin !== null && filters.roomsMin !== -1
                ? filters.roomsMax !== null && filters.roomsMax !== -1
                  ? `${filters.roomsMin}-${filters.roomsMax}`
                  : `${filters.roomsMin}+`
                : filters.roomsMax !== null && filters.roomsMax !== -1
                  ? `Max ${filters.roomsMax}`
                  : "Rooms"
            }
            isActive={
              (filters.roomsMin !== null && filters.roomsMin !== -1) ||
              (filters.roomsMax !== null && filters.roomsMax !== -1)
            }
            isOpen={openKey === "rooms"}
            onClear={
              filters.roomsMin || filters.roomsMax
                ? () => clearFilter("rooms")
                : undefined
            }
            onOpenChange={(open) => setOpenKey(open ? "rooms" : null)}
            dropdownWidth={80}
            dropdownOptions={COUNT_OPTIONS.map((n) => ({
              label: n === -1 ? "Any" : String(n),
              value: n,
            }))}
            dropdownSelectedLabel={
              filters.roomsMax !== null && filters.roomsMax !== -1
                ? String(filters.roomsMax)
                : "Any"
            }
            onSelectOption={(v: number, meta) => {
              setFilters((prev) => ({
                ...prev,
                rooms: null,
                roomsMin: null,
                roomsMax: v === -1 ? null : v,
              }));
              if (meta?.source !== "snap") closeDropdown();
            }}
            headerHeight={headerHeight}
          />
          <FilterButton
            label={
              (() => {
                const selectedCats = getSelectedPropertySubTypeCategories(
                  filters.propertySubType,
                );
                if (selectedCats.length > 1)
                  return `Type (${selectedCats.length})`;
                if (selectedCats.length === 1) return selectedCats[0].label;
                return "Type";
              })()
            }
            isActive={filters.propertySubType.length > 0}
            isOpen={openKey === "type"}
            onClear={
              filters.propertySubType.length > 0
                ? () => clearFilter("type")
                : undefined
            }
            onOpenChange={(open) => setOpenKey(open ? "type" : null)}
            dropdownWidth={180}
            multiSelect
            dropdownOptions={[
              { label: "Any", value: null },
              ...PROPERTY_SUBTYPE_CONFIG.map((t) => ({
                label: t.label,
                value: t.value,
              })),
            ]}
            dropdownSelectedValues={getSelectedPropertySubTypeCategories(
              filters.propertySubType,
            ).map((c) => c.value)}
            onSelectOption={(v: string | null) => {
              setFilters((prev) => {
                if (!v) return { ...prev, propertySubType: [] };
                return {
                  ...prev,
                  propertySubType: togglePropertySubTypeCategory(
                    v,
                    prev.propertySubType,
                  ),
                };
              });
            }}
            icon={
              <TypeIcon
                size={24}
                color={
                  filters.propertySubType.length > 0 ? "#FFFFFF" : "#606060"
                }
              />
            }
            headerHeight={headerHeight}
          />
          <FilterButton
            label={filters.sort === "relevance" ? "Sort" : sortLabel}
            isActive={filters.sort !== "relevance"}
            isOpen={openKey === "sort"}
            onClear={
              filters.sort !== "relevance"
                ? () => clearFilter("sort")
                : undefined
            }
            onOpenChange={(open) => setOpenKey(open ? "sort" : null)}
            dropdownWidth={180}
            dropdownOptions={SORT_OPTIONS.map((s) => ({
              label: s.label,
              value: s.value,
            }))}
            dropdownSelectedLabel={sortLabel}
            onSelectOption={(v: SortOption, meta) => {
              setFilters((prev) => ({ ...prev, sort: v }));
              if (meta?.source !== "snap") closeDropdown();
            }}
            icon={
              <ListIcon
                size={24}
                color={filters.sort !== "relevance" ? "#FFFFFF" : "#606060"}
              />
            }
            headerHeight={headerHeight}
          />
        </ScrollView>
        </View>
      </Animated.View>

      {view === "swipe" && (
        <View
          onLayout={onLayoutResultsHeader}
          className="flex-row z-0 relative justify-between items-center px-5 pt-3 mb-4"
        >
          <View>
            <CustomText
              className=" font-bold leading-tight text-black"
              size={24}
            >
              Search Results
            </CustomText>
            <CustomText className=" text-gray-500 mt-0.5" size={14}>
              {resultCount} listings
            </CustomText>
          </View>
          <FilterButton
            label={sortLabel}
            className="flex-row justify-center items-center bg-white p-3 rounded-[12px] border border-black/10"
            isActive={filters.sort !== "relevance"}
            isOpen={openKey === "sort"}
            onOpenChange={(open) => setOpenKey(open ? "sort" : null)}
            dropdownWidth={180}
            dropdownOptions={SORT_OPTIONS.map((s) => ({
              label: s.label,
              value: s.value,
            }))}
            dropdownSelectedLabel={sortLabel}
            onSelectOption={(v: any, meta) => {
              setFilters((prev) => ({ ...prev, sort: v }));
              if (meta?.source !== "snap") closeDropdown();
            }}
            headerHeight={headerHeight + resultsHeaderHeight + 12}
          />
        </View>
      )}
    </View>
  );
};

export default SearchHeader;
