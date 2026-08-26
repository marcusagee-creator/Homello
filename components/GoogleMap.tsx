import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
} from "react";
import { StyleSheet, View, ViewStyle, Text, Platform } from "react-native";
import MapView, { Marker, Region, Polyline } from "react-native-maps";
import * as Location from "expo-location";
import { LIGHT_GOOGLE_MAP_STYLE } from "@/utils/googleMapConfig";
import MarkerIcon from "@/assets/map/MarkerIcon";
import { Briefcase, Dumbbell, Coffee, GraduationCap, ShoppingCart, MapPin, Home } from "lucide-react-native";
import { getCategoryColor } from "@/components/screens/listing/components/lifestyleHelpers";

/**
 * `isGesture` tells us whether the camera moved because the user touched it or
 * because we animated it. Google Maps only, so it's absent on Apple Maps.
 */
export type MapRegionDetails = { isGesture?: boolean };

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title?: string;
  name?: string;
  description?: string;
  variant?: "pill" | "pin" | "dot" | "property" | "cluster" | "lifestyle";
  category?: string;
  count?: number;
}

const LifestyleIcon = ({ category, name, size = 16, color = "white" }: { category?: string; name?: string; size?: number; color?: string }) => {
  const cat = category?.toLowerCase() || "";
  const placeName = name?.toLowerCase() || "";
  const searchText = `${cat} ${placeName}`;
  if (searchText.includes("work") || searchText.includes("office")) return <Briefcase size={size} color={color} />;
  if (searchText.includes("gym") || searchText.includes("fitness")) return <Dumbbell size={size} color={color} />;
  if (searchText.includes("coffee") || searchText.includes("cafe")) return <Coffee size={size} color={color} />;
  if (searchText.includes("school") || searchText.includes("education")) return <GraduationCap size={size} color={color} />;
  if (searchText.includes("grocery") || searchText.includes("shop") || searchText.includes("market")) return <ShoppingCart size={size} color={color} />;
  return <MapPin size={size} color={color} />;
};

const getCategoryColorFromMarker = (category?: string, name?: string) => {
  return getCategoryColor(category, name);
};

/** Markers mounted per frame — small enough to keep each commit under a frame budget. */
const MARKER_BATCH_SIZE = 40;

export type GoogleMapHandle = {
  animateTo: (region: Region, duration?: number) => void;
  fitToCoordinates: (coordinates: { latitude: number; longitude: number }[], options?: { edgePadding?: { top: number; right: number; bottom: number; left: number }; animated?: boolean }) => void;
  pointForCoordinate: (
    coordinate: { latitude: number; longitude: number },
  ) => Promise<{ x: number; y: number }>;
};

interface GoogleMapProps {
  style?: ViewStyle;
  region?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  markers?: MapMarker[];
  showLifestyleLines?: boolean;
  showsUserLocation?: boolean;
  onRegionChange?: (
    region: {
      latitude: number;
      longitude: number;
      latitudeDelta: number;
      longitudeDelta: number;
    },
    details: MapRegionDetails,
  ) => void;
  onRegionChangeComplete?: (
    region: {
      latitude: number;
      longitude: number;
      latitudeDelta: number;
      longitudeDelta: number;
    },
    details: MapRegionDetails,
  ) => void;
  onMarkerPress?: (marker: MapMarker) => void;
  onPress?: () => void;
}

const MapMarkerComponent = React.memo(({
  m,
  handleMarkerPress,
}: {
  m: MapMarker;
  handleMarkerPress: (m: MapMarker) => void;
}) => {
  // Tracking view changes re-rasterizes the marker bitmap every frame, so stop as
  // soon as the custom content has laid out once.
  const [tracksViewChanges, setTracksViewChanges] = useState(true);
  const stopTracking = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setTracksViewChanges(true);
    return () => {
      if (stopTracking.current) clearTimeout(stopTracking.current);
    };
  }, [m.variant, m.title, m.count, m.category, m.name]);

  const handleContentLayout = useCallback(() => {
    if (stopTracking.current) clearTimeout(stopTracking.current);
    // One tick after layout so the final content is captured in the bitmap.
    stopTracking.current = setTimeout(() => setTracksViewChanges(false), 0);
  }, []);

  return (
    <Marker
      identifier={m.id}
      coordinate={{ latitude: m.latitude, longitude: m.longitude }}
      tracksViewChanges={tracksViewChanges}
      anchor={
        m.variant === "pin"
          ? { x: 0.5, y: 36 / 44 }
          : m.variant === "dot" || m.variant === "property" || m.variant === "cluster" || m.variant === "lifestyle"
          ? { x: 0.5, y: 0.5 }
          : { x: 0.5, y: 0.5 }
      }
      onPress={(e) => {
        e.stopPropagation?.();
        handleMarkerPress(m);
      }}
    >
      <View
        pointerEvents="none"
        collapsable={false}
        onLayout={handleContentLayout}
        style={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {m.variant === "dot" ? (
          // Plain views only — an SVG icon here costs far too much when hundreds
          // of dots mount at once at low zoom.
          <View style={{
            height: 18,
            width: 18,
            borderRadius: 9,
            borderWidth: 2,
            borderColor: "white",
            backgroundColor: "#1F4FFF",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.25,
            shadowRadius: 2,
            elevation: 3,
          }} />
        ) : m.variant === "property" ? (
          <View style={{
            height: 40,
            width: 40,
            borderRadius: 20,
            borderWidth: 2,
            borderColor: "white",
            backgroundColor: "#1F4FFF",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
            alignItems: "center",
            justifyContent: "center"
          }}>
            <Home size={20} color="white" />
          </View>
        ) : m.variant === "lifestyle" ? (
          <View style={{ alignItems: "center" }}>
            <View
              style={{
                height: 36,
                width: 36,
                borderRadius: 18,
                borderWidth: 2,
                borderColor: "white",
                backgroundColor: getCategoryColorFromMarker(m.category, m.name || m.title),
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                elevation: 5,
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <LifestyleIcon category={m.category} name={m.name || m.title} size={18} color="white" />
            </View>
            {(m.name || m.title) && (
              <View style={{
                marginTop: 4,
                paddingHorizontal: 8,
                paddingVertical: 3,
                backgroundColor: "rgba(255,255,255,0.95)",
                borderRadius: 12,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.15,
                shadowRadius: 2,
                elevation: 2,
              }}>
                <Text style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: "#111827"
                }} numberOfLines={1}>
                  {m.name || m.title}
                </Text>
              </View>
            )}
          </View>
        ) : m.variant === "cluster" ? (
          <View style={{
            height: 40,
            width: 40,
            borderRadius: 20,
            borderWidth: 2,
            borderColor: "white",
            backgroundColor: "#1F4FFF",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
            alignItems: "center",
            justifyContent: "center"
          }}>
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "white" }}>{m.count || 0}</Text>
          </View>
        ) : m.title ? (
          <View
            style={{
              height: 32,
              minWidth: 60,
              borderRadius: 16,
              backgroundColor: "#1F4FFF",
              paddingHorizontal: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
              borderWidth: 1,
              borderColor: "white",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "white", letterSpacing: -0.5 }}>
              {m.title}
            </Text>
          </View>
        ) : (
          <MarkerIcon />
        )}
      </View>
    </Marker>
  );
}, (prev, next) => {
  // Each fetch returns fresh objects, so compare by value to keep markers that
  // didn't actually move or change from re-rendering.
  const a = prev.m;
  const b = next.m;
  return (
    a.id === b.id &&
    a.latitude === b.latitude &&
    a.longitude === b.longitude &&
    a.variant === b.variant &&
    a.title === b.title &&
    a.name === b.name &&
    a.count === b.count &&
    a.category === b.category &&
    prev.handleMarkerPress === next.handleMarkerPress
  );
});
MapMarkerComponent.displayName = "MapMarkerComponent";

const GoogleMap = forwardRef<GoogleMapHandle, GoogleMapProps>(
  (
    {
      style,
      initialRegion,
      markers = [],
      showLifestyleLines = false,
      showsUserLocation = true,
      onRegionChange,
      onRegionChangeComplete,
      onMarkerPress,
      onPress,
    },
    ref,
  ) => {
    const mapRef = useRef<MapView>(null);
    const lastMarkerPressTime = useRef(0);
    const hasInitialPan = useRef(false);

    useImperativeHandle(ref, () => ({
      animateTo: (reg: Region, duration = 400) => {
        // We still use animateToRegion for smooth movement,
        // but we don't need to force the 'region' prop if we want to stay uncontrolled.
        mapRef.current?.animateToRegion(reg, duration);
      },
      fitToCoordinates: (coords, options) => {
        mapRef.current?.fitToCoordinates(coords, options);
      },
      pointForCoordinate: (coordinate) => {
        if (!mapRef.current?.pointForCoordinate) {
          return Promise.resolve({ x: 0, y: 0 });
        }
        return mapRef.current.pointForCoordinate(coordinate);
      },
    }));

    const onMarkerPressRef = useRef(onMarkerPress);
    onMarkerPressRef.current = onMarkerPress;

    // Stable identity keeps memoized markers from re-rendering on every pan frame.
    const handleMarkerPress = useCallback((m: MapMarker) => {
      lastMarkerPressTime.current = Date.now();
      onMarkerPressRef.current?.(m);
    }, []);

    const handleMapPress = () => {
      // On some platforms, map onPress can fire immediately after marker onPress,
      // which often leads to selection being cleared.
      const now = Date.now();
      if (now - lastMarkerPressTime.current < 500) {
        return;
      }
      if (onPress) {
        onPress();
      }
    };

    const resolvedInitialRegion: Region | undefined = useMemo(() => {
      if (initialRegion) {
        return {
          latitude: initialRegion.latitude,
          longitude: initialRegion.longitude,
          latitudeDelta: initialRegion.latitudeDelta,
          longitudeDelta: initialRegion.longitudeDelta,
        };
      }
      return undefined;
    }, [initialRegion]);

    const propertyMarker = useMemo(() => markers.find(m => m.variant === "pin" || m.variant === "dot" || m.variant === "property"), [markers]);
    const lifestyleMarkers = useMemo(() => markers.filter(m => m.variant === "lifestyle"), [markers]);

    /**
     * Mounting hundreds of custom markers in a single commit blocks the UI thread
     * for hundreds of ms. For a brand new set (a search or a big jump) add them in
     * batches across frames so the first markers appear immediately. When the set
     * mostly overlaps the previous one — a pan refetch — mount everything at once,
     * since React reuses the existing markers by key and only the delta is new.
     */
    const [mountedMarkerCount, setMountedMarkerCount] = useState(MARKER_BATCH_SIZE);
    const prevMarkerIds = useRef<Set<string>>(new Set());

    useEffect(() => {
      const ids = new Set(markers.map((m) => m.id));
      let reused = 0;
      prevMarkerIds.current.forEach((id) => {
        if (ids.has(id)) reused += 1;
      });
      prevMarkerIds.current = ids;

      const mostlyReused = markers.length > 0 && reused >= markers.length / 2;
      if (mostlyReused || markers.length <= MARKER_BATCH_SIZE) {
        setMountedMarkerCount(markers.length);
        return;
      }

      setMountedMarkerCount(MARKER_BATCH_SIZE);
      let count = MARKER_BATCH_SIZE;
      let frame: ReturnType<typeof requestAnimationFrame> | null = null;

      const addBatch = () => {
        count = Math.min(count + MARKER_BATCH_SIZE, markers.length);
        setMountedMarkerCount(count);
        if (count < markers.length) {
          frame = requestAnimationFrame(addBatch);
        }
      };
      frame = requestAnimationFrame(addBatch);

      return () => {
        if (frame != null) cancelAnimationFrame(frame);
      };
    }, [markers]);

    const visibleMarkers = useMemo(
      () => markers.slice(0, mountedMarkerCount),
      [markers, mountedMarkerCount],
    );

    useEffect(() => {
      let isMounted = true;
      async function initUserLocation() {
        try {
          if (!showsUserLocation || hasInitialPan.current || initialRegion) return;
          const existing = await Location.getForegroundPermissionsAsync();
          if (existing.status !== "granted") return;
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const reg: Region = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          };
          if (isMounted && !hasInitialPan.current) {
            mapRef.current?.animateToRegion(reg, 600);
          }
        } catch {
          // ignore
        }
      }
      initUserLocation();
      return () => {
        isMounted = false;
      };
    }, [showsUserLocation, initialRegion]);

    return (
      <View
        style={[
          { flex: 1, minHeight: 200, borderRadius: 0, overflow: "hidden" },
          style,
        ]}
        className=" flex-1 w-full"
      >
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={Platform.OS === "android" ? "google" : undefined}
          showsUserLocation={showsUserLocation}
          userInterfaceStyle="light"
          customMapStyle={LIGHT_GOOGLE_MAP_STYLE}
          initialRegion={resolvedInitialRegion}
          moveOnMarkerPress={false}
          onPress={handleMapPress}
          onRegionChange={(r, details) => {
            if (onRegionChange) {
              onRegionChange(
                {
                  latitude: r.latitude,
                  longitude: r.longitude,
                  latitudeDelta: r.latitudeDelta,
                  longitudeDelta: r.longitudeDelta,
                },
                details,
              );
            }
          }}
          onRegionChangeComplete={(r, details) => {
            hasInitialPan.current = true;
            if (onRegionChangeComplete) {
              onRegionChangeComplete(
                {
                  latitude: r.latitude,
                  longitude: r.longitude,
                  latitudeDelta: r.latitudeDelta,
                  longitudeDelta: r.longitudeDelta,
                },
                details,
              );
            }
          }}
        >
          {showLifestyleLines && propertyMarker && lifestyleMarkers.map((m, idx) => (
            <Polyline
              key={`line-${idx}`}
              coordinates={[
                { latitude: propertyMarker.latitude, longitude: propertyMarker.longitude },
                { latitude: m.latitude, longitude: m.longitude },
              ]}
              strokeColor={getCategoryColorFromMarker(m.category, m.name || m.title)}
              strokeWidth={3}
              lineDashPattern={Platform.OS === "ios" ? [5, 5] : undefined}
              lineCap="round"
            />
          ))}

          {visibleMarkers.map((m) => (
            <MapMarkerComponent
              key={m.id}
              m={m}
              handleMarkerPress={handleMarkerPress}
            />
          ))}
        </MapView>
      </View>
    );
  },
);
GoogleMap.displayName = "GoogleMap";

const styles = StyleSheet.create({
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});

export default GoogleMap;
