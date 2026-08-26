import axios from "axios";
import { Platform } from "react-native";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAP_API_KEY as string;

if (!API_KEY) {
  console.error("[GoogleMap] CRITICAL: EXPO_PUBLIC_GOOGLE_MAP_API_KEY is not defined in environment variables!");
}

/**
 * Get headers for Google API requests to handle restricted keys.
 * If the API key is restricted to bundle IDs/package names, these headers are required for REST calls.
 */
const getGoogleApiHeaders = () => {
  const headers: Record<string, string> = {};
  if (Platform.OS === "ios") {
    headers["X-Ios-Bundle-Identifier"] = "com.homello.app";
  } else if (Platform.OS === "android") {
    headers["X-Android-Package"] = "com.homello.app";
  }
  return headers;
};

interface Coordinates {
  latitude: number;
  longitude: number;
}

export type PlaceSuggestion = {
  description: string;
  placeId: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
};

export type ZipCodeDetails = {
  latitude: number;
  longitude: number;
  address: string;
};

const getZipCodeDetails = async (
  zipCode: string,
): Promise<ZipCodeDetails> => {
  try {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json`,
      {
        params: {
          address: zipCode,
          key: API_KEY,
        },
        headers: getGoogleApiHeaders(),
      },
    );

    if (response.data.status === "OK" && response.data.results.length > 0) {
      const result = response.data.results[0];
      const location = result.geometry.location;
      return {
        latitude: location?.lat,
        longitude: location?.lng,
        address: result.formatted_address,
      };
    } else if (response.data.status === "ZERO_RESULTS") {
      throw new Error("Invalid ZIP code. Please provide a valid ZIP code.");
    } else {
      console.error("[GoogleMap] Geocode API Error Status:", response.data.status);
      console.error("[GoogleMap] Geocode API Error Message:", response.data.error_message || "No error message provided");
      throw new Error("Unable to fetch coordinates due to an unknown error.");
    }
  } catch (error: any) {
    // console.log('Error getting coordinates:', error.message);
    throw new Error(error.message || "Failed to get coordinates.");
  }
};

const getCoordinatesFromZipCode = async (
  zipCode: string,
): Promise<Coordinates> => {
  const details = await getZipCodeDetails(zipCode);
  return {
    latitude: details.latitude,
    longitude: details.longitude,
  };
};

const BASE_URL = "https://maps.googleapis.com/maps/api/geocode/json";

async function isZipcodeInState(
  zipcode: string,
  expectedState: string,
): Promise<boolean> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        address: zipcode,
        key: API_KEY,
      },
      headers: getGoogleApiHeaders(),
    });

    const results = response.data.results;
    if (!results || results.length === 0) {
      console.log("No results found for ZIP code");
      return false;
    }

    // Extract state from address components
    for (const result of results) {
      for (const component of result.address_components) {
        if (component.types.includes("administrative_area_level_1")) {
          const stateShortName = component.short_name;
          return stateShortName === expectedState;
        }
      }
    }

    return false;
  } catch (error) {
    console.log("Error fetching geocode data:", error);
    return false;
  }
}

async function isZipcode(zipcode: string): Promise<boolean> {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        address: zipcode,
        key: API_KEY,
      },
      headers: getGoogleApiHeaders(),
    });

    const results = response.data.results;
    if (!results || results.length === 0) {
      console.log("No results found for ZIP code");
      return false;
    }

    // Check if any result has a postal_code component
    for (const result of results) {
      for (const component of result.address_components) {
        if (component.types.includes("postal_code")) {
          return true;
        }
      }
    }

    return false;
  } catch (error) {
    console.log("Error fetching geocode data:", error);
    return false;
  }
}

/**
 * Fetch place suggestions from Google Places Autocomplete API.
 * Returns a list of city/place descriptions and placeIds.
 */
async function getPlaceSuggestions(
  input: string,
  opts?: { country?: string; types?: string },
): Promise<PlaceSuggestion[]> {
  if (!input || input.trim().length < 2) return [];
  const url = "https://maps.googleapis.com/maps/api/place/autocomplete/json";
  const params: Record<string, string> = {
    input,
    key: API_KEY,
  };
  if (opts?.types) params.types = opts.types;
  if (opts?.country) params.components = `country:${opts.country}`;
  try {
    const res = await axios.get(url, { 
      params,
      headers: getGoogleApiHeaders(),
    });
    console.log("[GoogleMap] API Response Status:", res.data?.status);
    if (res.data?.status !== "OK" && res.data?.status !== "ZERO_RESULTS") {
      console.warn("[GoogleMap] API Warning/Error Status:", res.data?.status);
      console.warn("[GoogleMap] API Error Message:", res.data?.error_message || "No error message provided by Google");
    }
    const preds = res.data?.predictions ?? [];
    return preds.map((p: any) => ({
      description: p.description,
      placeId: p.place_id,
      structured_formatting: p.structured_formatting,
    }));
  } catch (e: any) {
    console.error("Error fetching place suggestions:", e);
    return [];
  }
}

/**
 * Fetch place details (coords + address components) using Place Details API.
 * Frontend is the source of truth for structured location — backend should not parse addresses.
 */
export type PlaceKind = "locality" | "postal_code" | "region" | "address" | "other";

export type PlaceDetails = {
  lat: number;
  lng: number;
  address?: string;
  streetNumber?: string;
  routeShort?: string;
  routeLong?: string;
  /** Street variants from Place Details: shortText + longText route forms */
  streetAddress?: string[];
  city?: string;
  state?: string;
  stateLongName?: string;
  postalCode?: string;
  types?: string[];
  placeKind: PlaceKind;
  viewport?: {
    neLat: number;
    neLng: number;
    swLat: number;
    swLng: number;
  };
};

export type PlaceViewport = NonNullable<PlaceDetails["viewport"]>;

const DEFAULT_MAP_DELTA = 0.05;

/**
 * Convert a Google Place viewport (NE/SW bounds) into a react-native-maps Region.
 * Falls back to a point + default zoom when bounds are missing or invalid.
 */
export function getMapRegionForLocation(
  location: {
    lat: number;
    lng: number;
    viewport?: PlaceViewport | null;
  },
  fallbackDelta = DEFAULT_MAP_DELTA,
): {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
} {
  const vp = location.viewport;
  const neLat = vp?.neLat;
  const neLng = vp?.neLng;
  const swLat = vp?.swLat;
  const swLng = vp?.swLng;

  if (
    typeof neLat === "number" &&
    typeof neLng === "number" &&
    typeof swLat === "number" &&
    typeof swLng === "number" &&
    Number.isFinite(neLat) &&
    Number.isFinite(neLng) &&
    Number.isFinite(swLat) &&
    Number.isFinite(swLng)
  ) {
    const latitudeDelta = Math.abs(neLat - swLat);
    const longitudeDelta = Math.abs(neLng - swLng);
    if (latitudeDelta > 0 && longitudeDelta > 0) {
      return {
        latitude: (neLat + swLat) / 2,
        longitude: (neLng + swLng) / 2,
        latitudeDelta,
        longitudeDelta,
      };
    }
  }

  return {
    latitude: location.lat,
    longitude: location.lng,
    latitudeDelta: fallbackDelta,
    longitudeDelta: fallbackDelta,
  };
}

type AddressComponent = {
  types?: string[];
  long_name?: string;
  short_name?: string;
  longText?: string;
  shortText?: string;
};

function componentLong(c?: AddressComponent): string | undefined {
  return c?.long_name || c?.longText || undefined;
}

function componentShort(c?: AddressComponent): string | undefined {
  return c?.short_name || c?.shortText || undefined;
}

function findComponent(
  components: AddressComponent[],
  type: string,
): AddressComponent | undefined {
  return components.find((c) => c.types?.includes(type));
}

function derivePlaceKind(types: string[] = []): PlaceKind {
  if (
    types.some((t) =>
      ["street_address", "premise", "subpremise", "route"].includes(t),
    )
  ) {
    return "address";
  }
  if (types.includes("postal_code")) return "postal_code";
  if (
    types.some((t) =>
      ["locality", "postal_town", "sublocality", "sublocality_level_1"].includes(
        t,
      ),
    )
  ) {
    return "locality";
  }
  if (
    types.some((t) =>
      [
        "administrative_area_level_1",
        "administrative_area_level_2",
        "administrative_area_level_3",
      ].includes(t),
    )
  ) {
    return "region";
  }
  return "other";
}

function extractCityFromComponents(
  components: AddressComponent[],
): string | undefined {
  const byType = (type: string) =>
    componentLong(findComponent(components, type));

  return (
    byType("locality") ||
    byType("postal_town") ||
    byType("sublocality") ||
    byType("sublocality_level_1") ||
    byType("neighborhood") ||
    byType("administrative_area_level_3") ||
    byType("administrative_area_level_2")
  );
}

/**
 * Build street line variants from Place Details street_number + route short/long.
 * Aligns shortText/longText tokens and expands the cartesian product so MLS hybrids
 * like "W Calla Road" (short dir + long type) are covered alongside pure short/long.
 */
function buildStreetAddressVariants(
  streetNumber?: string,
  routeShort?: string,
  routeLong?: string,
): string[] | undefined {
  const normalizeRoute = (route?: string) =>
    (route ?? "")
      .replace(/[\u2010-\u2015\u2212]/g, " ")
      .replace(/\s*-\s*/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const shortParts = normalizeRoute(routeShort).split(" ").filter(Boolean);
  const longParts = normalizeRoute(routeLong).split(" ").filter(Boolean);

  let routeVariants: string[] = [];

  if (shortParts.length && longParts.length && shortParts.length === longParts.length) {
    // Per-token options from shortText/longText, then cartesian product
    const optionsPerToken = shortParts.map((shortTok, i) => {
      const longTok = longParts[i];
      return [...new Set([shortTok, longTok].filter(Boolean))];
    });

    routeVariants = optionsPerToken.reduce<string[]>(
      (acc, options) => {
        if (acc.length === 0) return options;
        return acc.flatMap((prefix) => options.map((opt) => `${prefix} ${opt}`));
      },
      [],
    );
  } else {
    routeVariants = [...new Set([normalizeRoute(routeShort), normalizeRoute(routeLong)].filter(Boolean))];
  }

  const streetVariants = routeVariants
    .map((route) => [streetNumber, route].filter(Boolean).join(" ").trim())
    .filter(Boolean);

  const unique = [...new Set(streetVariants)];
  return unique.length > 0 ? unique : undefined;
}

function parseAddressComponents(components: AddressComponent[]) {
  const streetNumber = componentLong(findComponent(components, "street_number"));
  const routeComp = findComponent(components, "route");
  const routeShort = componentShort(routeComp);
  const routeLong = componentLong(routeComp);
  const streetAddress = buildStreetAddressVariants(streetNumber, routeShort, routeLong);

  const stateComp = findComponent(components, "administrative_area_level_1");
  const postal =
    componentLong(findComponent(components, "postal_code")) ||
    componentShort(findComponent(components, "postal_code"));

  return {
    streetNumber,
    routeShort,
    routeLong,
    streetAddress,
    city: extractCityFromComponents(components),
    state: componentShort(stateComp),
    stateLongName: componentLong(stateComp),
    postalCode: postal,
  };
}

async function getPlaceLatLng(placeId: string): Promise<PlaceDetails | null> {
  if (!placeId) return null;
  const url = "https://maps.googleapis.com/maps/api/place/details/json";
  try {
    const res = await axios.get(url, {
      params: {
        place_id: placeId,
        fields:
          "geometry,formatted_address,address_components,types,name",
        key: API_KEY,
      },
      headers: getGoogleApiHeaders(),
    });
    console.log(
      "[GoogleMap] Place Details API Response Status:",
      res.data?.status,
    );
    if (res.data?.status !== "OK") {
      console.warn(
        "[GoogleMap] Place Details API Error Message:",
        res.data?.error_message || res.data?.status,
      );
    }
    const result = res.data?.result;
    const loc = result?.geometry?.location;
    if (loc?.lat == null || loc?.lng == null) return null;

    const components: AddressComponent[] =
      result?.address_components ?? result?.addressComponents ?? [];
    const types: string[] = result?.types ?? [];
    const parsed = parseAddressComponents(components);
    const viewport = result?.geometry?.viewport;
    const placeKind = derivePlaceKind(types);

    // If Google types are sparse, treat presence of street number/route as an address
    const resolvedKind =
      placeKind === "other" && (parsed.streetAddress?.length ?? 0) > 0
        ? "address"
        : placeKind;

    return {
      lat: loc.lat,
      lng: loc.lng,
      address: result?.formatted_address ?? result?.displayName?.text ?? result?.name,
      ...parsed,
      types,
      placeKind: resolvedKind,
      viewport: viewport
        ? {
            neLat: viewport.northeast?.lat ?? viewport.high?.latitude,
            neLng: viewport.northeast?.lng ?? viewport.high?.longitude,
            swLat: viewport.southwest?.lat ?? viewport.low?.latitude,
            swLng: viewport.southwest?.lng ?? viewport.low?.longitude,
          }
        : undefined,
    };
  } catch {
    return null;
  }
}

const getCoordinatesFromAddress = async (
  address: string,
): Promise<{ lat: number; lng: number } | null> => {
  try {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json`,
      {
        params: {
          address: address,
          key: API_KEY,
        },
        headers: getGoogleApiHeaders(),
      },
    );

    if (response.data.status === "OK" && response.data.results.length > 0) {
      const result = response.data.results[0];
      const location = result.geometry.location;
      return {
        lat: location?.lat,
        lng: location?.lng,
      };
    }
    return null;
  } catch (error) {
    console.error("[GoogleMap] Error getting coordinates from address:", error);
    return null;
  }
};

export interface CommuteInfo {
  distance: string | null;
  duration: string | null;
  durationValue: number | null; // in seconds
  distanceValue: number | null; // in meters
  source: "google" | "haversine";
  status: "ok" | "fallback";
}

const EARTH_RADIUS_METERS = 6371000;
const METERS_PER_MILE = 1609.344;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const calculateStraightLineDistanceMeters = (
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
) => {
  const lat1 = toRadians(origin.lat);
  const lat2 = toRadians(destination.lat);
  const deltaLat = toRadians(destination.lat - origin.lat);
  const deltaLng = toRadians(destination.lng - origin.lng);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLng / 2) *
      Math.sin(deltaLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_METERS * c;
};

const formatDistanceMiles = (distanceMeters: number) => {
  const distanceMiles = distanceMeters / METERS_PER_MILE;

  if (!Number.isFinite(distanceMiles)) return null;
  if (distanceMiles < 0.1) return "0.1 mi";
  if (distanceMiles < 10) {
    return `${(Math.round(distanceMiles * 10) / 10).toFixed(1)} mi`;
  }

  return `${Math.round(distanceMiles)} mi`;
};

const getFallbackCommuteInfo = (
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
): CommuteInfo | null => {
  const distanceValue = calculateStraightLineDistanceMeters(origin, destination);
  const distance = formatDistanceMiles(distanceValue);

  if (!distance) return null;

  return {
    distance,
    duration: null,
    durationValue: null,
    distanceValue: Math.round(distanceValue),
    source: "haversine",
    status: "fallback",
  };
};

/**
 * Fetch distance and duration between two points using Distance Matrix API.
 */
const getCommuteTime = async (
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  mode: "driving" | "walking" | "bicycling" | "transit" = "driving",
): Promise<CommuteInfo | null> => {
  const url = "https://maps.googleapis.com/maps/api/distancematrix/json";
  try {
    const res = await axios.get(url, {
      params: {
        origins: `${origin.lat},${origin.lng}`,
        destinations: `${destination.lat},${destination.lng}`,
        mode,
        key: API_KEY,
      },
      headers: getGoogleApiHeaders(),
    });

    const topLevelStatus = res.data?.status;
    const errorMessage = res.data?.error_message;
    const element = res.data?.rows?.[0]?.elements?.[0];
    const elementStatus = element?.status;

    if (topLevelStatus === "OK" && elementStatus === "OK") {
      return {
        distance: element.distance?.text ?? null,
        duration: element.duration?.text ?? null,
        durationValue: element.duration?.value ?? null,
        distanceValue: element.distance?.value ?? null,
        source: "google",
        status: "ok",
      };
    }

    console.warn("[GoogleMap] Distance Matrix non-OK response", {
      topLevelStatus,
      errorMessage: errorMessage ?? null,
      elementStatus: elementStatus ?? null,
      origin,
      destination,
      mode,
    });

    return getFallbackCommuteInfo(origin, destination);
  } catch (e) {
    console.error("[GoogleMap] Error fetching commute time:", e);
    return getFallbackCommuteInfo(origin, destination);
  }
};

export {
  getCoordinatesFromZipCode,
  getZipCodeDetails,
  isZipcodeInState,
  isZipcode,
  getPlaceSuggestions,
  getPlaceLatLng,
  getCoordinatesFromAddress,
  getCommuteTime,
};
