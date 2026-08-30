export type Nullable<T> = T | null;

export interface PropertyCoordinates {
  lat?: Nullable<number>;
  lng?: Nullable<number>;
}

export interface PropertyAddress {
  streetAddress?: Nullable<string>;
  city?: Nullable<string>;
  state?: Nullable<string>;
  zipCode?: Nullable<string>;
  coordinates?: Nullable<PropertyCoordinates>;
}

export interface PropertyPhoto {
  url?: Nullable<string>;
  publicId?: Nullable<string>;
  caption?: Nullable<string>;
}

export interface Property {
  id: string;
  title?: Nullable<string>;
  description?: Nullable<string>;
  phoneNo?: Nullable<string>;
  price: number;
  originalPrice: number;
  address: PropertyAddress;
  streetAddress?: string;
  city: string;
  neighborhood: string;
  type?: string;
  rooms?: Nullable<number>;
  beds: number;
  baths: number;
  sqft: number;
  image?: Nullable<string>;
  isNew: boolean;
  isFavorite: boolean;
  latitude?: Nullable<number>;
  longitude?: Nullable<number>;
  isMls?: Nullable<boolean>;
  matchReasons?: Nullable<Nullable<string>[]>;
  noOfBedrooms?: Nullable<number>;
  noOfFullBathRooms?: Nullable<number>;
  noOf12BathRooms?: Nullable<number>;
  livingArea?: Nullable<number>;
  yearBuilt?: Nullable<number>;
  propertyType?: Nullable<string>;
  propertySubType?: Nullable<string>;
  photos?: Nullable<Nullable<string>[]>;
  createdBy?: Nullable<string>;
  activeContractId?: Nullable<string>;
  images?: string[];
  listAgentName?: Nullable<string>;
  listAgentEmail?: Nullable<string>;
  listAgentPhone?: Nullable<string>;
  daysOnMarket?: Nullable<number>;
  standardStatus?: Nullable<string>;
  /** When this listing cycle went on the market (MLS ListingContractDate). */
  listingContractDate?: Nullable<string>;
  /** When this listing cycle sold (MLS CloseDate). Null while still on market. */
  closeDate?: Nullable<string>;
  parkingFeatures?: Nullable<Nullable<string>[]>;
  patioAndPorchFeatures?: Nullable<Nullable<string>[]>;
  fireplacesTotal?: Nullable<number>;
  heating?: Nullable<Nullable<string>[]>;
  cooling?: Nullable<Nullable<string>[]>;
  appliances?: Nullable<Nullable<string>[]>;
  roomsTotal?: Nullable<number>;
  basement?: Nullable<Nullable<string>[]>;
  lotSizeAcres?: Nullable<number>;
  lotSizeSource?: Nullable<string>;
  constructionMaterials?: Nullable<Nullable<string>[]>;
  taxAnnualAmount?: Nullable<number>;
  view?: Nullable<Nullable<string>[]>;
  garageSpaces?: Nullable<number>;
  stories?: Nullable<number>;
}
