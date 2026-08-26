import React, {
  useMemo,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
  useCallback,
} from "react";
import { View, Pressable, type LayoutChangeEvent } from "react-native";
import GoogleMap, {
  GoogleMapHandle,
  type MapRegionDetails,
} from "@/components/GoogleMap";
import { useMapClustering } from "@/hooks/useMapClustering";
import MapPropertyCard from "./MapPropertyCard";
import { Property } from "@/types/property";
import useScreenSize from "@/hooks/useScreenSize";
import { router } from "expo-router";
import { useAuthStore } from "@/store/useAuthStore";
import { Plus, Minus } from "lucide-react-native";
import type { Viewport } from "../SearchScreen";
import { getMapRegionForLocation } from "@/utils/func/google-map";
import { DEFAULT_OHIO_MAP_REGION } from "@/constants/searchDefaults";

const CARD_HEIGHT = 156;
const CARD_MARGIN = 12;
const MARKER_GAP = 16;

type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

function regionToViewport(r: Region): Viewport {
  return {
    neLat: r.latitude + r.latitudeDelta / 2,
    neLng: r.longitude + r.longitudeDelta / 2,
    swLat: r.latitude - r.latitudeDelta / 2,
    swLng: r.longitude - r.longitudeDelta / 2,
  };
}

function latLngToPoint(
  lat: number,
  lng: number,
  region: Region,
  mapWidth: number,
  mapHeight: number,
) {
  if (!mapWidth || !mapHeight || !region.latitudeDelta || !region.longitudeDelta) {
    return null;
  }
  const x =
    ((lng - (region.longitude - region.longitudeDelta / 2)) /
      region.longitudeDelta) *
    mapWidth;
  const y =
    ((region.latitude + region.latitudeDelta / 2 - lat) / region.latitudeDelta) *
    mapHeight;
  return { x, y };
}

interface MapViewProps {
  data: Property[];
  isLoading?: boolean;
  /** Fired only for user pan/zoom (not when we animate to a searched place). */
  onViewportChange?: (viewport: Viewport) => void;
  onIsDraggingChange?: (isDragging: boolean) => void;
  selectedLocation?: {
    lat: number;
    lng: number;
    viewport?: Viewport;
  } | null;
  contentBottomInset?: number;
  contentTopInset?: number;
  hideSelectedCard?: boolean;
}

const MapView = forwardRef<GoogleMapHandle, MapViewProps>(
  (
    {
      data,
      isLoading,
      onViewportChange,
      onIsDraggingChange,
      selectedLocation,
      contentBottomInset = 280,
      contentTopInset = 0,
    },
    ref,
  ) => {
    const { wp } = useScreenSize();
    const [selectedProperty, setSelectedProperty] = useState<Property | null>(
      null,
    );
    const [mapSize, setMapSize] = useState({ width: 0, height: 0 });
    const mapRef = useRef<GoogleMapHandle>(null);
    const isDragging = useRef(false);
    const dragTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastFittedKey = useRef<string | null>(null);
    const user = useAuthStore((s) => s.user);
    const [region, setRegion] = useState(() => {
      if (selectedLocation) {
        return getMapRegionForLocation(selectedLocation);
      }
      if (
        typeof user?.preferences?.currentLocation?.lat === "number" &&
        typeof user?.preferences?.currentLocation?.lng === "number"
      ) {
        return {
          latitude: user.preferences.currentLocation.lat,
          longitude: user.preferences.currentLocation.lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };
      }
      return { ...DEFAULT_OHIO_MAP_REGION };
    });
    const regionRef = useRef(region);

    useImperativeHandle(ref, () => ({
      animateTo: (reg, duration) => {
        mapRef.current?.animateTo(reg, duration);
      },
      fitToCoordinates: (coords, options) => {
        mapRef.current?.fitToCoordinates(coords, options);
      },
      pointForCoordinate: (coordinate) =>
        mapRef.current?.pointForCoordinate(coordinate) ??
        Promise.resolve({ x: 0, y: 0 }),
    }));

    // Move camera to the searched place. Do NOT call onViewportChange —
    // the parent already set the query viewport from the place details.
    useEffect(() => {
      if (!selectedLocation || !mapRef.current) return;

      const key = [
        selectedLocation.lat,
        selectedLocation.lng,
        selectedLocation.viewport?.neLat,
        selectedLocation.viewport?.neLng,
        selectedLocation.viewport?.swLat,
        selectedLocation.viewport?.swLng,
      ].join(":");
      if (lastFittedKey.current === key) return;
      lastFittedKey.current = key;

      const nextRegion = getMapRegionForLocation(selectedLocation);
      mapRef.current.animateTo(nextRegion, 600);
      regionRef.current = nextRegion;
      setRegion(nextRegion);
    }, [selectedLocation]);

    const handleRegionChange = (r: Region, details?: MapRegionDetails) => {
      regionRef.current = r;
      if (selectedProperty) setRegion(r);
      if (details?.isGesture !== true) return;

      if (!isDragging.current) {
        isDragging.current = true;
        onIsDraggingChange?.(true);
      }
      if (dragTimeout.current) clearTimeout(dragTimeout.current);
      dragTimeout.current = setTimeout(() => {
        isDragging.current = false;
        onIsDraggingChange?.(false);
      }, 300);
    };

    // Only user gestures update the search viewport.
    const handleRegionChangeComplete = (
      r: Region,
      details?: MapRegionDetails,
    ) => {
      regionRef.current = r;
      setRegion(r);

      if (details?.isGesture !== true) return;

      if (dragTimeout.current) clearTimeout(dragTimeout.current);
      isDragging.current = false;
      onIsDraggingChange?.(false);
      onViewportChange?.(regionToViewport(r));
    };

    const lastNonEmptyData = useRef<Property[]>(data);
    if (data.length > 0) lastNonEmptyData.current = data;
    const mapData =
      data.length > 0 ? data : isLoading ? lastNonEmptyData.current : data;

    const markers = useMapClustering(mapData, region);
    const initialRegionRef = useRef(region);
    const initialRegion = initialRegionRef.current;

    // Zoom buttons aren't gestures, so we emit the new viewport ourselves.
    const zoomBy = (factor: number) => {
      const current = regionRef.current;
      const next = {
        ...current,
        latitudeDelta: current.latitudeDelta * factor,
        longitudeDelta: current.longitudeDelta * factor,
      };
      mapRef.current?.animateTo(next, 300);
      regionRef.current = next;
      setRegion(next);
      onViewportChange?.(regionToViewport(next));
    };

    const onMapLayout = useCallback((e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      setMapSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    }, []);

    const cardWidth = Math.min(
      wp(78),
      Math.max(mapSize.width - CARD_MARGIN * 2, 0) || wp(78),
    );
    const visibleMapTop = Math.max(CARD_MARGIN, contentTopInset + CARD_MARGIN);

    const getCardPositionForPoint = useCallback(
      (point: { x: number; y: number }) => {
        const visLeft = CARD_MARGIN;
        const visRight = mapSize.width - CARD_MARGIN;
        const searchBottom = visibleMapTop;
        const maxLeft = Math.max(visLeft, visRight - cardWidth);
        const left = Math.min(
          Math.max(point.x - cardWidth / 2, visLeft),
          maxLeft,
        );
        const aboveTop = point.y - CARD_HEIGHT - MARKER_GAP;
        const belowTop = point.y + MARKER_GAP + 20;
        return {
          left,
          top: aboveTop < searchBottom ? belowTop : aboveTop,
        };
      },
      [cardWidth, mapSize.width, visibleMapTop],
    );

    const selectedCardPosition = useMemo(() => {
      if (
        !selectedProperty ||
        selectedProperty.latitude == null ||
        selectedProperty.longitude == null
      ) {
        return null;
      }
      const point = latLngToPoint(
        selectedProperty.latitude,
        selectedProperty.longitude,
        region,
        mapSize.width,
        mapSize.height,
      );
      if (!point || mapSize.width <= 0 || mapSize.height <= 0) return null;
      if (
        point.x < -40 ||
        point.x > mapSize.width + 40 ||
        point.y < -40 ||
        point.y > mapSize.height + 40
      ) {
        return null;
      }
      return getCardPositionForPoint(point);
    }, [selectedProperty, region, mapSize, getCardPositionForPoint]);

    return (
      <View className="flex-1 relative" onLayout={onMapLayout}>
        <GoogleMap
          ref={mapRef}
          style={{ width: "100%", height: "100%" }}
          initialRegion={initialRegion}
          markers={markers}
          onRegionChange={handleRegionChange}
          onRegionChangeComplete={handleRegionChangeComplete}
          onPress={() => setSelectedProperty(null)}
          onMarkerPress={(m) => {
            if (m.variant === "cluster") {
              const next = {
                latitude: m.latitude,
                longitude: m.longitude,
                latitudeDelta: region.latitudeDelta / 2,
                longitudeDelta: region.longitudeDelta / 2,
              };
              mapRef.current?.animateTo(next, 450);
              regionRef.current = next;
              setRegion(next);
              onViewportChange?.(regionToViewport(next));
              return;
            }
            const property = mapData.find((d) => d.id === m.id);
            if (property) setSelectedProperty(property);
          }}
        />

        <View
          className="absolute right-4 bg-white rounded-xl border border-black/5 overflow-hidden"
          style={{
            bottom: contentBottomInset,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Pressable
            onPress={() => zoomBy(0.5)}
            className="p-3 active:bg-gray-100 border-b border-black/5"
          >
            <Plus size={20} color="#000" />
          </Pressable>
          <Pressable
            onPress={() => zoomBy(2)}
            className="p-3 active:bg-gray-100"
          >
            <Minus size={20} color="#000" />
          </Pressable>
        </View>

        {selectedProperty && selectedCardPosition && (
          <View
            pointerEvents="box-none"
            className="absolute"
            style={{
              left: selectedCardPosition.left,
              top: selectedCardPosition.top,
              width: cardWidth,
            }}
          >
            <MapPropertyCard
              item={selectedProperty}
              selected={true}
              width={cardWidth}
              onPress={() => {
                router.navigate({
                  pathname: `/listing/[id]`,
                  params: {
                    id: selectedProperty.id,
                    isMls: selectedProperty.isMls ? "true" : "false",
                  },
                });
              }}
            />
          </View>
        )}
      </View>
    );
  },
);

MapView.displayName = "MapView";

export default MapView;
