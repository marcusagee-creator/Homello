import { useMemo } from "react";
import { Property } from "@/types/property";
import { MapMarker } from "@/components/GoogleMap";

interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

/** toLocaleString() goes through Intl and is slow when run for hundreds of markers. */
const formatPrice = (price: number) =>
  String(Math.round(price)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const useMapClustering = (data: Property[], region: Region): MapMarker[] => {
  const SHOW_PRICE_THRESHOLD = 0.1;
  // Keying off the boolean instead of the raw delta keeps marker identities stable
  // across zoom changes that don't cross the threshold, so markers don't re-render.
  const showPrices = region.latitudeDelta < SHOW_PRICE_THRESHOLD;

  const markers = useMemo(() => {
    return data.flatMap((item) => {
      const lat = typeof item.latitude === "number" ? item.latitude : undefined;
      const lng = typeof item.longitude === "number" ? item.longitude : undefined;
      if (lat === undefined || lng === undefined) {
        return [];
      }

      return [
        {
          id: item.id,
          latitude: lat,
          longitude: lng,
          variant: showPrices ? "pill" : "dot",
          title: showPrices ? `$${formatPrice(item.price ?? 0)}` : undefined,
        } satisfies MapMarker,
      ];
    });
  }, [data, showPrices]);

  return markers;
};
