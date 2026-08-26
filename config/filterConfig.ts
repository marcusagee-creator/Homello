import type {
  BudgetRange,
  SortOption,
} from "@/components/screens/tabs/search/SearchScreen";
import ApartmentIcon from "@/assets/icons/listing/property-type/ApartmentIcon";
import CondoIcon from "@/assets/icons/listing/property-type/CondoIcon";
import HomeIcon from "@/assets/icons/listing/property-type/HomeIcon";
import MarkerIcon from "@/assets/icons/listing/property-type/MarkerIcon";
import MultiFamilyIcon from "@/assets/icons/listing/property-type/MultiFamilyIcon";
import OtherIcon from "@/assets/icons/listing/property-type/OtherIcon";
import TownhouseIcon from "@/assets/icons/listing/property-type/TownhouseIcon";

/**
 * Centralized filter config and shared types
 */
export type FilterKey =
  | "budget"
  | "beds"
  | "baths"
  | "rooms"
  | "type"
  | "sort"
  | "status";

export const BUDGET_RANGES: BudgetRange[] = [
  { label: "Any", minPrice: -1, maxPrice: -1 },
  { label: "150k - 200k", minPrice: 150_000, maxPrice: 200_000 },
  { label: "200k - 250k", minPrice: 200_000, maxPrice: 250_000 },
  { label: "250k - 300k", minPrice: 250_000, maxPrice: 300_000 },
  { label: "300k - 400k", minPrice: 300_000, maxPrice: 400_000 },
  { label: "400k - 500k", minPrice: 400_000, maxPrice: 500_000 },
  { label: "500k - 750k", minPrice: 500_000, maxPrice: 750_000 },
  { label: "750k - 1M", minPrice: 750_000, maxPrice: 1_000_000 },
  { label: "1M - 2M", minPrice: 1_000_000, maxPrice: 2_000_000 },
];

export const COUNT_OPTIONS: number[] = [-1, 1, 2, 3, 4, 5];

export const BEDS_OPTIONS: number[] = [-1, 1, 2, 3, 4, 5];

export const ROOM_MIN_OPTIONS: string[] = ["No Min", "1", "2", "3", "4", "5"];
export const ROOM_MAX_OPTIONS: string[] = ["No Max", "1", "2", "3", "4", "5+"];

export const GARAGE_MIN_OPTIONS: string[] = ["No Min", "1", "2", "3", "4"];
export const GARAGE_MAX_OPTIONS: string[] = ["No Max", "1", "2", "3", "4+"];

export const STORY_MIN_OPTIONS: string[] = ["No Min", "1", "2", "3"];
export const STORY_MAX_OPTIONS: string[] = ["No Max", "1", "2", "3+"];

export const ROOM_OPTIONS: { label: string; value: string | number }[] = [
  { label: "Any", value: "Any" },
  { label: "1", value: 1 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5+", value: "5+" },
];

/** MLS PropertySubType values grouped into filter categories */
export const PROPERTY_SUBTYPE_CONFIG = [
  {
    label: "Houses",
    value: "houses",
    values: ["SingleFamilyResidence", "Residential"],
    Icon: HomeIcon,
  },
  {
    label: "Townhomes",
    value: "townhomes",
    values: ["Townhouse"],
    Icon: TownhouseIcon,
  },
  {
    label: "Multi-family",
    value: "multi_family",
    values: ["Duplex", "Triplex", "Quadruplex", "MultiFamily"],
    Icon: MultiFamilyIcon,
  },
  {
    label: "Condos/Co-ops",
    value: "condos_coops",
    values: ["Condominium"],
    Icon: CondoIcon,
  },
  {
    label: "Lots/Land",
    value: "lots_land",
    values: ["UnimprovedLand", "Land"],
    Icon: MarkerIcon,
  },
  {
    label: "Apartments",
    value: "apartments",
    values: ["Apartment"],
    Icon: ApartmentIcon,
  },
  {
    label: "Commercial",
    value: "commercial",
    values: [
      "Office",
      "Retail",
      "Industrial",
      "Warehouse",
      "MixedUse",
      "HotelMotel",
      "Business",
      "Commercial",
    ],
    Icon: OtherIcon,
  },
  {
    label: "Others",
    value: "others",
    values: ["Other", "Farm", "DeededParking"],
    Icon: OtherIcon,
  },
] as const;

export type PropertySubTypeCategory =
  (typeof PROPERTY_SUBTYPE_CONFIG)[number]["value"];

export const SUBTYPE_OPTIONS: string[] = PROPERTY_SUBTYPE_CONFIG.flatMap(
  (t) => [...t.values],
);

export function getPropertySubTypeCategory(categoryValue: string) {
  return PROPERTY_SUBTYPE_CONFIG.find((t) => t.value === categoryValue);
}

/** Categories whose MLS subtypes are fully present in `selectedSubtypes`. */
export function getSelectedPropertySubTypeCategories(
  selectedSubtypes: string[],
) {
  const selected = new Set(selectedSubtypes);
  return PROPERTY_SUBTYPE_CONFIG.filter((cat) =>
    cat.values.every((v) => selected.has(v)),
  );
}

/** Toggle a category's MLS subtypes in/out of a selected-subtypes list. */
export function togglePropertySubTypeCategory(
  categoryValue: string,
  selectedSubtypes: string[],
): string[] {
  const cat = getPropertySubTypeCategory(categoryValue);
  if (!cat) return selectedSubtypes;

  const selected = new Set(selectedSubtypes);
  const isSelected = cat.values.every((v) => selected.has(v));

  if (isSelected) {
    cat.values.forEach((v) => selected.delete(v));
  } else {
    cat.values.forEach((v) => selected.add(v));
  }
  return Array.from(selected);
}

/** Post-property flow uses GraphQL PropertyType enum, not MLS subtypes */
export const POST_PROPERTY_TYPE_CONFIG = [
  { label: "Single Family", value: "SingleFamily", Icon: HomeIcon },
  { label: "Condo", value: "Condo", Icon: CondoIcon },
  { label: "Town House", value: "TownHouse", Icon: TownhouseIcon },
  { label: "Multi-family", value: "MultiFamily", Icon: MultiFamilyIcon },
  { label: "Lot/Land", value: "LotLand", Icon: MarkerIcon },
  { label: "Other", value: "Other", Icon: OtherIcon },
] as const;

export const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: "Relevance", value: "relevance" },
  { label: "Price: Low to High", value: "price_low" },
  { label: "Price: High to Low", value: "price_high" },
  { label: "Newest", value: "newest" },
];

export const STATUS_OPTIONS = [
  { label: "For Sale", value: "ForSale" },
  { label: "For Rent", value: "ForRent" },
  { label: "Sold", value: "Sold" },
];

export const KEYWORD_SUGGESTIONS: string[] = [
  "Pool",
  "Water front",
  "Basement",
  "Gated",
  "Pond",
];

export const SQUARE_FEET_MIN_OPTIONS: string[] = [
  "No Min",
  "500",
  "1000",
  "1500",
  "2000",
];

export const SQUARE_FEET_MAX_OPTIONS: string[] = [
  "No Max",
  "1000",
  "2000",
  "3000",
  "4000+",
];

export const LOT_SIZE_MIN_OPTIONS: string[] = [
  "No Min",
  "1000",
  "5000",
  "10000",
];

export const LOT_SIZE_MAX_OPTIONS: string[] = [
  "No Max",
  "5000",
  "10000",
  "20000+",
];

export const HOME_AGE_MIN_OPTIONS: string[] = ["No Min", "1", "5", "10", "20"];

export const HOME_AGE_MAX_OPTIONS: string[] = [
  "No Max",
  "5",
  "10",
  "20",
  "50+",
];

export const GARAGE_OPTIONS: { label: string; value: string | number }[] = [
  { label: "Any", value: "Any" },
  { label: "1+", value: "1+" },
  { label: "2+", value: "2+" },
  { label: "3+", value: "3+" },
];

export const STORY_OPTIONS: { label: string; value: string | number }[] = [
  { label: "Any", value: "Any" },
  { label: "Single", value: "Single" },
  { label: "Multi", value: "Multi" },
];

/**
 * View filter options. `value` must match MLS Legacy OData View lookup values
 * stored on `mlsproperties.view` (e.g. ParkGreenbelt, Hills).
 */
export const VIEW_OPTIONS: Array<{ label: string; value: string }> = [
  { label: "City", value: "City" },
  { label: "Park", value: "Park" },
  { label: "Hill", value: "Hills" },
  { label: "Lake", value: "Lake" },
  { label: "Ocean", value: "Ocean" },
  { label: "River", value: "River" },
  { label: "Water", value: "Water" },
];
