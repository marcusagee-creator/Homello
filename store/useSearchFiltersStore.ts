import { create } from "zustand";
import type {
  SearchFilters,
} from "@/components/screens/tabs/search/SearchScreen";
import { DEFAULT_OHIO_LOCATION } from "@/constants/searchDefaults";

type SelectedLocation = {
  address: string;
  lat: number;
  lng: number;
  streetAddress?: string[];
  city?: string;
  state?: string;
  postalCode?: string;
  placeKind?: "locality" | "postal_code" | "region" | "address" | "other";
  types?: string[];
  viewport?: {
    neLat: number;
    neLng: number;
    swLat: number;
    swLng: number;
  };
} | null;

type SearchFiltersState = {
  filters: SearchFilters;
  searchQuery: string;
  selectedLocation: SelectedLocation;
  setFilters: (
    updater: SearchFilters | ((prev: SearchFilters) => SearchFilters),
  ) => void;
  setSearchQuery: (q: string) => void;
  setSelectedLocation: (loc: SelectedLocation) => void;
  resetFilters: () => void;
};

const initialFilters: SearchFilters = {
  budget: null,
  beds: null,
  baths: null,
  roomsMin: null,
  roomsMax: null,
  rooms: null,
  propertySubType: [],
  status: null,
  sort: "relevance",

  // Additional filters
  city: null,
  state: DEFAULT_OHIO_LOCATION.state,
  keywords: [],
  viewType: null,

  lotSizeMin: null,
  lotSizeMax: null,
  livingAreaMin: null,
  livingAreaMax: null,
  storiesMin: null,
  storiesMax: null,
  bedsMin: null,
  bedsMax: null,
  parkingMin: null,
  parkingMax: null,
  bathsMin: null,
  bathsMax: null,
  homeAgeMin: null,
  homeAgeMax: null,
  daysOnHomelloMin: null,
  daysOnHomelloMax: null,
};

export const useSearchFiltersStore = create<SearchFiltersState>((set) => ({
  filters: initialFilters,
  searchQuery: DEFAULT_OHIO_LOCATION.address,
  selectedLocation: { ...DEFAULT_OHIO_LOCATION },
  setFilters: (updater) =>
    set((state) => ({
      filters:
        typeof updater === "function" ? updater(state.filters) : updater,
    })),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setSelectedLocation: (loc) => set({ selectedLocation: loc }),
  resetFilters: () =>
    set({
      filters: initialFilters,
      selectedLocation: { ...DEFAULT_OHIO_LOCATION },
      searchQuery: DEFAULT_OHIO_LOCATION.address,
    }),
}));
