import type { Region } from "react-native-maps";

/** Default search area when the user has not chosen a place yet. */
export const DEFAULT_OHIO_LOCATION = {
  address: "Ohio, USA",
  lat: 40.4173,
  lng: -82.9071,
  state: "OH",
  placeKind: "region" as const,
  /** Approximate state bounds from Google Places geometry.viewport */
  viewport: {
    neLat: 41.9775,
    neLng: -80.5187,
    swLat: 38.4032,
    swLng: -84.8202,
  },
};

export const DEFAULT_OHIO_MAP_REGION: Region = {
  latitude: DEFAULT_OHIO_LOCATION.lat,
  longitude: DEFAULT_OHIO_LOCATION.lng,
  latitudeDelta:
    DEFAULT_OHIO_LOCATION.viewport.neLat - DEFAULT_OHIO_LOCATION.viewport.swLat,
  longitudeDelta:
    DEFAULT_OHIO_LOCATION.viewport.neLng - DEFAULT_OHIO_LOCATION.viewport.swLng,
};
