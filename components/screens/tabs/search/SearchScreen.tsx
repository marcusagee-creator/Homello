import React, { useMemo, useState, useRef, useEffect, useCallback } from "react";
import { View, Keyboard, StyleSheet, type LayoutChangeEvent } from "react-native";
import { router } from "expo-router";
import BottomSheet, {
  type BottomSheetBackgroundProps,
  type BottomSheetHandleProps,
} from "@gorhom/bottom-sheet";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";

import useInsets from "@/hooks/useInsets";

import PropertyList from "./components/PropertyList";
import PropertySwipeList from "./components/PropertySwipeList";
import MapView from "./components/MapView";
import SearchHeader from "./components/SearchHeader";
import { StatusBar } from "expo-status-bar";

import { propertyService } from "@/lib/services/propertyService";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useSearchFiltersStore } from "@/store";
import type { LocationData } from "./components/SearchLocationInput";
import { getMapRegionForLocation } from "@/utils/func/google-map";
import type { Property } from "@/types/property";

export type Viewport = {
  neLat: number;
  neLng: number;
  swLat: number;
  swLng: number;
};

export type BudgetRange = {
  label: string;
  minPrice: number;
  maxPrice: number;
};

export type SortOption = "relevance" | "price_low" | "price_high" | "newest";

export type SearchFilters = {
  budget: BudgetRange | null;
  beds: number | null;
  baths: number | null;
  rooms: number | null;
  roomsMin?: number | null;
  roomsMax?: number | null;
  propertySubType: string[];
  status: string | null;
  sort: SortOption;

  // Additional filters
  city?: string | null;
  state?: string | null;
  keywords: string[];
  viewType: string | null;

  lotSizeMin?: number | null;
  lotSizeMax?: number | null;
  livingAreaMin?: number | null;
  livingAreaMax?: number | null;
  storiesMin?: number | null;
  storiesMax?: number | null;
  bedsMin?: number | null;
  bedsMax?: number | null;
  parkingMin?: number | null;
  parkingMax?: number | null;
  bathsMin?: number | null;
  bathsMax?: number | null;
  homeAgeMin?: number | null;
  homeAgeMax?: number | null;
  daysOnHomelloMin?: number | null;
  daysOnHomelloMax?: number | null;
};

/**
 * Collapsed sheet height above the tab bar: handle + "houses found" row.
 */
const SHEET_PEEK_CONTENT_HEIGHT = 70;
const SHEET_TOP_RADIUS = 24;
/** How far the nearly-full sheet tucks under the search header. */
const SHEET_FULL_HEADER_OVERLAP = 20;
/** Round coords so tiny float noise doesn't create a second query key. */
const roundViewport = (vp: Viewport): Viewport => ({
  neLat: Number(vp.neLat.toFixed(5)),
  neLng: Number(vp.neLng.toFixed(5)),
  swLat: Number(vp.swLat.toFixed(5)),
  swLng: Number(vp.swLng.toFixed(5)),
});

const viewportForLocation = (location: {
  lat: number;
  lng: number;
  viewport?: Viewport | null;
} | null): Viewport | null => {
  if (!location) return null;
  if (location.viewport) return roundViewport(location.viewport);
  const region = getMapRegionForLocation(location);
  return roundViewport({
    neLat: region.latitude + region.latitudeDelta / 2,
    neLng: region.longitude + region.longitudeDelta / 2,
    swLat: region.latitude - region.latitudeDelta / 2,
    swLng: region.longitude - region.longitudeDelta / 2,
  });
};

type SheetBackgroundProps = BottomSheetBackgroundProps & {
  animatedIndex: SharedValue<number>;
};

const AnimatedSheetBackground = ({
  style,
  animatedIndex,
}: SheetBackgroundProps) => {
  const animatedStyle = useAnimatedStyle(() => {
    const radius = interpolate(
      animatedIndex.value,
      [1, 2],
      [SHEET_TOP_RADIUS, 0],
      Extrapolation.CLAMP,
    );
    return {
      borderTopLeftRadius: radius,
      borderTopRightRadius: radius,
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[style, styles.sheetBackgroundBase, animatedStyle]}
    />
  );
};

const AnimatedSheetHandle = ({ animatedIndex }: BottomSheetHandleProps) => {
  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      animatedIndex.value,
      [1, 2],
      [1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <View style={styles.handleContainer}>
      <Animated.View style={[styles.sheetHandle, indicatorStyle]} />
    </View>
  );
};

const SearchScreen = () => {
  const { top } = useInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const [view, setView] = useState<"swipe" | "list" | "map">("list");
  const searchQuery = useSearchFiltersStore((s) => s.searchQuery);
  const setSearchQuery = useSearchFiltersStore((s) => s.setSearchQuery);
  const selectedLocation = useSearchFiltersStore((s) => s.selectedLocation);
  const setSelectedLocation = useSearchFiltersStore((s) => s.setSelectedLocation);
  const resetFilters = useSearchFiltersStore((s) => s.resetFilters);
  const [isFocused, setIsFocused] = useState(false);
  const filters = useSearchFiltersStore((s) => s.filters);
  const setFilters = useSearchFiltersStore((s) => s.setFilters);
  /**
   * Single source of truth for the map API request.
   * Updating this once = one findMapMarkers call.
   */
  const [mapRequest, setMapRequest] = useState(() => ({
    viewport: viewportForLocation(selectedLocation),
    /** true after user pan/zoom — ignore place city/state. */
    byMap: false,
    place: selectedLocation,
  }));
  const sheetRef = useRef<BottomSheet>(null);
  const panTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchRefetchTrigger, setSearchRefetchTrigger] = useState(0);
  const [sheetIndex, setSheetIndex] = useState(1);
  const initialSheetIndex = useRef(1);
  /** Measured height of the map/sheet host (extends under the tab bar). */
  const [sheetHostHeight, setSheetHostHeight] = useState(0);
  /** Expanded overlay header height (status inset + search + filters). */
  const [headerHeight, setHeaderHeight] = useState(0);
  const [headerContentHeight, setHeaderContentHeight] = useState(0);
  const animatedSheetIndex = useSharedValue(1);
  const isSheetMode = view === "list" || view === "map";

  const snapPoints = useMemo(() => {
    // Hosting container already sits above the tab bar via bottomInset.
    const usable =
      sheetHostHeight > tabBarHeight
        ? sheetHostHeight - tabBarHeight
        : sheetHostHeight;

    if (usable <= 0) {
      return [SHEET_PEEK_CONTENT_HEIGHT, 320, 560];
    }

    // Nearly full: sheet tucks a bit under the expanded SearchHeader.
    const full = Math.max(
      SHEET_PEEK_CONTENT_HEIGHT + 85,
      headerHeight > 0
        ? usable - headerHeight + SHEET_FULL_HEADER_OVERLAP
        : usable,
    );
    const peek = Math.min(SHEET_PEEK_CONTENT_HEIGHT, Math.round(full * 0.35));
    const mid = Math.round(peek + (full - peek) / 2);
    return [peek, mid, full];
  }, [sheetHostHeight, tabBarHeight, headerHeight]);

  const onSheetHostLayout = useCallback((e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.height);
    setSheetHostHeight((prev) => (prev === next ? prev : next));
  }, []);

  const onHeaderContentHeightChange = useCallback((height: number) => {
    const next = Math.round(height);
    setHeaderContentHeight((prev) =>
      Math.abs(prev - next) < 2 ? prev : next,
    );
  }, []);

  useEffect(() => {
    const next = Math.round(top + headerContentHeight);
    setHeaderHeight((prev) => (prev === next ? prev : next));
  }, [top, headerContentHeight]);

  const headerBackgroundStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      animatedSheetIndex.value,
      [1, 2],
      ["rgba(255,255,255,0)", "rgba(255,255,255,1)"],
    ),
  }));

  /** Locations this screen has already applied (avoids double-apply from Home). */
  const appliedLocationKey = useRef<string | null>(
    selectedLocation
      ? `${selectedLocation.lat},${selectedLocation.lng}`
      : null,
  );

  // Place chosen on Home (or elsewhere) while Search stays mounted.
  useEffect(() => {
    if (!selectedLocation) return;
    const key = `${selectedLocation.lat},${selectedLocation.lng}`;
    if (appliedLocationKey.current === key) return;
    appliedLocationKey.current = key;
    setMapRequest({
      viewport: viewportForLocation(selectedLocation),
      byMap: false,
      place: selectedLocation,
    });
  }, [selectedLocation]);

  const snapSheetToView = useCallback((nextView: typeof view) => {
    if (nextView === "list") {
      setSheetIndex(1);
      sheetRef.current?.snapToIndex(1);
    }
  }, []);

  const handleSetView = useCallback(
    (
      next: typeof view | ((prev: typeof view) => typeof view),
    ) => {
      const resolved = typeof next === "function" ? next(view) : next;
      if (resolved !== view) {
        snapSheetToView(resolved);
      }
      setView(resolved);
    },
    [view, snapSheetToView],
  );

  /** Suggestion tap: one update → one API call with place + its viewport. */
  const handleLocationSelect = (data: LocationData) => {
    if (panTimer.current) clearTimeout(panTimer.current);
    appliedLocationKey.current = `${data.lat},${data.lng}`;
    setSelectedLocation(data);
    setSearchQuery(data.address);
    setFilters((prev) => ({
      ...prev,
      city: data.city ?? null,
      state: data.state ?? null,
    }));
    setMapRequest({
      viewport: viewportForLocation(data),
      byMap: false,
      place: data,
    });
  };

  /** User pan/zoom: settle, then one update → one API call with the new viewport. */
  const handleMapViewportChange = useCallback((next: Viewport) => {
    if (panTimer.current) clearTimeout(panTimer.current);
    panTimer.current = setTimeout(() => {
      setMapRequest((prev) => ({
        viewport: roundViewport(next),
        byMap: true,
        place: prev.place,
      }));
    }, 150);
  }, []);

  const handleResetFilters = useCallback(() => {
    if (panTimer.current) clearTimeout(panTimer.current);
    resetFilters();
    const loc = useSearchFiltersStore.getState().selectedLocation;
    appliedLocationKey.current = loc ? `${loc.lat},${loc.lng}` : null;
    setMapRequest({
      viewport: viewportForLocation(loc),
      byMap: false,
      place: loc,
    });
    setSearchRefetchTrigger((prev) => prev + 1);
  }, [resetFilters]);

  const handleSheetChange = useCallback((index: number) => {
    if (index < 0) return;
    setSheetIndex(index);
  }, []);

  const renderSheetBackground = useCallback(
    (props: BottomSheetBackgroundProps) => (
      <AnimatedSheetBackground {...props} animatedIndex={animatedSheetIndex} />
    ),
    [animatedSheetIndex],
  );

  const place = mapRequest.byMap ? null : mapRequest.place;
  const searchByMapArea = mapRequest.byMap;
  const viewport = mapRequest.viewport;

  const getFilterParams = useCallback((
    pageParam?: number,
    currentViewport?: Viewport | null,
    isMap?: boolean,
  ) => {
    const mapRange = (min?: number | null, max?: number | null) => {
      const result: { min?: number; max?: number } = {};
      if (min !== null && min !== undefined && min !== -1) result.min = min;
      if (max !== null && max !== undefined && max !== -1) result.max = max;
      return Object.keys(result).length > 0 ? result : undefined;
    };

    const vp =
      currentViewport !== undefined
        ? currentViewport
        : isMap
          ? viewport
          : null;

    const placeKind = place?.placeKind;
    const hasSelectedPlace = Boolean(place);

    const locationCity = hasSelectedPlace
      ? place?.city || filters.city || undefined
      : undefined;
    const locationState = hasSelectedPlace
      ? place?.state || filters.state || undefined
      : undefined;
    const locationStreetAddress =
      hasSelectedPlace &&
      placeKind === "address" &&
      place?.streetAddress?.length
        ? place.streetAddress
        : undefined;
    const locationZipCode =
      hasSelectedPlace &&
      (placeKind === "postal_code" || placeKind === "address")
        ? place?.postalCode || undefined
        : undefined;

    const locationNear =
      hasSelectedPlace && place?.lat != null && place?.lng != null
        ? { lat: place.lat, lng: place.lng }
        : undefined;

    const params = {
      page: pageParam,
      limit: isMap ? 100 : 10,
      search:
        hasSelectedPlace || searchByMapArea
          ? undefined
          : searchQuery.trim()
            ? searchQuery.trim()
            : undefined,
      sortBy: filters.sort,
      streetAddress: locationStreetAddress,
      city: locationCity,
      state: locationState,
      zipCode: locationZipCode,
      near: locationNear,
      propertySubType:
        filters.propertySubType.length > 0
          ? filters.propertySubType
          : undefined,
      status: filters.status || undefined,
      keywords: filters.keywords,
      viewType: filters.viewType ? [filters.viewType] : undefined,
      price: mapRange(filters.budget?.minPrice, filters.budget?.maxPrice),
      lotSizeAcres: mapRange(filters.lotSizeMin, filters.lotSizeMax),
      livingArea: mapRange(filters.livingAreaMin, filters.livingAreaMax),
      stories: mapRange(filters.storiesMin, filters.storiesMax),
      noOfBedrooms: mapRange(
        filters.bedsMin ?? (filters.beds !== null ? filters.beds : undefined),
        filters.bedsMax,
      ),
      roomsTotal: mapRange(
        filters.roomsMin ??
          (filters.rooms !== null ? filters.rooms : undefined),
        filters.roomsMax,
      ),
      garageSpaces: mapRange(filters.parkingMin, filters.parkingMax),
      noOfBathrooms: mapRange(
        filters.bathsMin ??
          (filters.baths !== null ? filters.baths : undefined),
        filters.bathsMax,
      ),
      homeAge: mapRange(filters.homeAgeMin, filters.homeAgeMax),
      daysOnHomello: mapRange(
        filters.daysOnHomelloMin,
        filters.daysOnHomelloMax,
      ),
      viewport: isMap ? (vp || undefined) : undefined,
    };

    return params;
  }, [filters, place, searchQuery, searchByMapArea, viewport]);

  const mapQueryParams = useMemo(
    () => ({
      ...getFilterParams(undefined, viewport, true),
      limit: 200,
      page: undefined,
    }),
    [getFilterParams, viewport],
  );

  /** Sheet (map + list): lightweight mapProperties — much faster than full listings. */
  const {
    data: mapProperties = [],
    isLoading: isMapLoading,
  } = useQuery({
    queryKey: ["mapProperties", mapQueryParams],
    queryFn: () => propertyService.mapProperties(mapQueryParams),
    enabled: isSheetMode && viewport != null,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  /** Swipe: paginated full listings (not viewport-bound). */
  const {
    data: propertiesData,
    isLoading: isSwipeLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: [
      "properties",
      filters,
      selectedLocation,
      searchRefetchTrigger,
    ],
    queryFn: ({ pageParam = 1 }) => {
      const params = getFilterParams(pageParam, null, false);
      return propertyService.list({ ...params, limit: 10 });
    },
    initialPageParam: 1,
    enabled: view === "swipe",
    getNextPageParam: (lastPage) => {
      if (lastPage.pageInfo.hasMore) {
        return lastPage.pageInfo.page + 1;
      }
      return undefined;
    },
  });

  const countFilters = useMemo(
    () => getFilterParams(1, isSheetMode ? viewport : null, isSheetMode),
    [getFilterParams, isSheetMode, viewport],
  );
  const {
    data: deferredTotal,
    isPending: isCountLoading,
  } = useQuery({
    queryKey: ["propertiesCount", countFilters],
    queryFn: () => propertyService.count(countFilters),
    enabled:
      view === "swipe"
        ? !isSwipeLoading
        : !isMapLoading && viewport != null,
    placeholderData: keepPreviousData,
  });

  const swipeProperties = useMemo(
    () => propertiesData?.pages.flatMap((page) => page.items) ?? [],
    [propertiesData],
  );

  const filteredProperties: Property[] = isSheetMode
    ? mapProperties
    : swipeProperties;

  const isLoading = isSheetMode ? isMapLoading : isSwipeLoading;
  // Keep previous markers/list visible while a background refetch runs.
  const listIsRefreshing = isLoading && filteredProperties.length === 0;

  const totalCount = deferredTotal ?? null;
  const peekHeight = Number(snapPoints[0] ?? SHEET_PEEK_CONTENT_HEIGHT);
  const midHeight = Number(snapPoints[1] ?? peekHeight);
  const mapChromeBottomInset =
    tabBarHeight +
    (sheetIndex === 0
      ? peekHeight + 24
      : sheetIndex === 1
        ? midHeight + 24
        : 48);

  const openListing = useCallback((item: { id: string; isMls?: boolean | null }) => {
    router.navigate({
      pathname: `/listing/[id]`,
      params: { id: item.id, isMls: item.isMls ? "true" : "false" },
    });
  }, []);

  const searchHeader = (
    <SearchHeader
      view={view}
      setView={handleSetView}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      isFocused={isFocused}
      setIsFocused={setIsFocused}
      filters={filters}
      setFilters={setFilters}
      resultCount={totalCount ?? filteredProperties.length}
      onLocationSelect={handleLocationSelect}
      animatedSheetIndex={isSheetMode ? animatedSheetIndex : undefined}
      onExpandedHeightChange={
        isSheetMode ? onHeaderContentHeightChange : undefined
      }
      onClear={() => {
        if (panTimer.current) clearTimeout(panTimer.current);
        setFilters((prev) => ({
          ...prev,
          city: null,
          state: null,
        }));
        setSelectedLocation(null);
        appliedLocationKey.current = null;
        setMapRequest((prev) => ({
          viewport: prev.viewport,
          byMap: true,
          place: null,
        }));
        setSearchRefetchTrigger((prev) => prev + 1);
      }}
    />
  );

  if (view === "swipe") {
    return (
      <View style={{ flex: 1, paddingTop: top }} className="flex-1 bg-white">
        <StatusBar style="dark" />
        <View className="z-10 relative bg-white">{searchHeader}</View>
        <View style={{ flex: 1 }}>
          <PropertySwipeList
            data={filteredProperties}
            onCardPress={openListing}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onEndReached={fetchNextPage}
            isLoading={isLoading}
            filters={filters}
            onLocationPress={() => setIsFocused(true)}
            onResetFilters={handleResetFilters}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      {/*
        Host extends under the tab bar so BottomSheet can use bottomInset and
        sit flush on the tab-bar top edge. Header overlays the map.
      */}
      <View
        style={[styles.sheetHost, { marginBottom: -tabBarHeight }]}
        onLayout={onSheetHostLayout}
      >
        <MapView
          data={filteredProperties}
          isLoading={listIsRefreshing}
          onViewportChange={handleMapViewportChange}
          selectedLocation={mapRequest.byMap ? null : selectedLocation}
          contentBottomInset={mapChromeBottomInset}
          contentTopInset={headerHeight}
        />

        {sheetHostHeight > 0 && headerHeight > 0 ? (
          <BottomSheet
            ref={sheetRef}
            index={initialSheetIndex.current}
            animateOnMount={false}
            snapPoints={snapPoints}
            bottomInset={tabBarHeight}
            animatedIndex={animatedSheetIndex}
            onChange={handleSheetChange}
            enablePanDownToClose={false}
            enableOverDrag={false}
            enableDynamicSizing={false}
            backgroundComponent={renderSheetBackground}
            handleComponent={AnimatedSheetHandle}
            enableContentPanningGesture
            keyboardBehavior="extend"
            android_keyboardInputMode="adjustResize"
          >
            <View style={styles.sheetBody}>
              <PropertyList
                inBottomSheet
                bottomInset={24}
                data={filteredProperties}
                totalCount={totalCount}
                isCountLoading={isCountLoading}
                onPress={openListing}
                onEndReached={undefined}
                isFetchingNextPage={false}
                isLoading={listIsRefreshing}
                filters={filters}
                onLocationPress={() => {
                  Keyboard.dismiss();
                  setIsFocused(true);
                }}
                onResetFilters={handleResetFilters}
              />
            </View>
          </BottomSheet>
        ) : null}
      </View>

      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.headerOverlay,
          { paddingTop: top },
          headerBackgroundStyle,
        ]}
      >
        {searchHeader}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  sheetHost: {
    flex: 1,
    width: "100%",
  },
  headerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  sheetBackgroundBase: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  handleContainer: {
    alignItems: "center",
    paddingVertical: 12,
  },
  sheetHandle: {
    backgroundColor: "#D1D5DB",
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  sheetBody: {
    flex: 1,
  },
});

export default SearchScreen;
