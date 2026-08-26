import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Property } from "@/types/property";

const MAX_RECENT = 30;

export type RecentlyViewedItem = Pick<
  Property,
  | "id"
  | "title"
  | "price"
  | "originalPrice"
  | "address"
  | "city"
  | "neighborhood"
  | "beds"
  | "baths"
  | "sqft"
  | "image"
  | "images"
  | "isMls"
  | "isNew"
  | "isFavorite"
> & {
  viewedAt: number;
};

type RecentlyViewedState = {
  items: RecentlyViewedItem[];
  addViewed: (property: Property) => void;
  clear: () => void;
};

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      items: [],
      addViewed: (property) => {
        if (!property?.id) return;
        const next: RecentlyViewedItem = {
          id: property.id,
          title: property.title,
          price: property.price,
          originalPrice: property.originalPrice ?? property.price,
          address: property.address,
          city: property.city,
          neighborhood: property.neighborhood,
          beds: property.beds,
          baths: property.baths,
          sqft: property.sqft,
          image: property.image,
          images: property.images,
          isMls: property.isMls,
          isNew: property.isNew ?? false,
          isFavorite: property.isFavorite ?? false,
          viewedAt: Date.now(),
        };
        const filtered = get().items.filter((item) => item.id !== property.id);
        set({ items: [next, ...filtered].slice(0, MAX_RECENT) });
      },
      clear: () => set({ items: [] }),
    }),
    {
      name: "recently-viewed-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
