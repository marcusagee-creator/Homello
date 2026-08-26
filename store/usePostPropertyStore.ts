import { create } from "zustand";

export type PostPropertyType =
  | "SingleFamily"
  | "MultiFamily"
  | "Condo"
  | "TownHouse"
  | "LotLand"
  | "Other"
  | null;

export type PhotoCategory = "interior" | "exterior" | "neighbourhood";

export type PostPropertyPhoto = {
  id: string;
  uri: string;
};

type FeatureGroupKey =
  | "appliances"
  | "basement"
  | "floorCovering"
  | "rooms"
  | "indoorFeatures"
  | "coolingType"
  | "heatingType"
  | "heatingFuel"
  | "buildingAmenities"
  | "architecturalStyle"
  | "exterior"
  | "outdoorAmenities"
  | "roof"
  | "view"
  | "parking";

export type PostPropertyState = {
  addressQuery: string;
  confirmedAddress: string | null;
  confirmedCoords: { lat: number; lng: number } | null;

  propertyType: PostPropertyType;
  bedrooms: string | null;
  fullBaths: string | null;
  halfBaths: string | null;
  quarterBaths: string | null;
  livingAreaSqft: string | null;
  lotSizeAcres: string | null;
  yearBuilt: string | null;
  hoaDuesMonthly: string | null;
  basementSqft: string | null;
  garageSqft: string | null;
  price: string | null;
  description: string;

  contactPhoneCountryCode: string;
  contactPhoneNumber: string | null;

  numberOfRooms: string | null;
  numberOfStories: string | null;
  numberOfParkingSpaces: string | null;

  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;

  features: Record<FeatureGroupKey, string[]>;

  photos: Record<PhotoCategory, PostPropertyPhoto[]>;
  thumbnailId: string | null;
  draftId: string | null;

  setAddressQuery: (v: string) => void;
  setConfirmedAddress: (v: string | null) => void;
  setConfirmedCoords: (v: { lat: number; lng: number } | null) => void;

  setPropertyType: (v: PostPropertyType) => void;
  setBedrooms: (v: string | null) => void;
  setFullBaths: (v: string | null) => void;
  setHalfBaths: (v: string | null) => void;
  setQuarterBaths: (v: string | null) => void;
  setLivingAreaSqft: (v: string | null) => void;
  setLotSizeAcres: (v: string | null) => void;
  setYearBuilt: (v: string | null) => void;
  setHoaDuesMonthly: (v: string | null) => void;
  setBasementSqft: (v: string | null) => void;
  setGarageSqft: (v: string | null) => void;
  setPrice: (v: string | null) => void;
  setDescription: (v: string) => void;

  setContactPhoneCountryCode: (v: string) => void;
  setContactPhoneNumber: (v: string | null) => void;

  setNumberOfRooms: (v: string | null) => void;
  setNumberOfStories: (v: string | null) => void;
  setNumberOfParkingSpaces: (v: string | null) => void;

  setStreetAddress: (v: string) => void;
  setCity: (v: string) => void;
  setState: (v: string) => void;
  setZipCode: (v: string) => void;

  toggleFeature: (group: FeatureGroupKey, value: string) => void;

  addPhotos: (category: PhotoCategory, items: PostPropertyPhoto[]) => void;
  removePhoto: (category: PhotoCategory, id: string) => void;
  setThumbnailId: (id: string | null) => void;
  setDraftId: (id: string | null) => void;

  loadDraft: (draft: PostPropertyState) => void;
  reset: () => void;
};

const initialState: Omit<
  PostPropertyState,
  | "setAddressQuery"
  | "setConfirmedAddress"
  | "setConfirmedCoords"
  | "setPropertyType"
  | "setBedrooms"
  | "setFullBaths"
  | "setHalfBaths"
  | "setQuarterBaths"
  | "setLivingAreaSqft"
  | "setLotSizeAcres"
  | "setYearBuilt"
  | "setHoaDuesMonthly"
  | "setBasementSqft"
  | "setGarageSqft"
  | "setPrice"
  | "setDescription"
  | "setContactPhoneCountryCode"
  | "setContactPhoneNumber"
  | "setNumberOfRooms"
  | "setNumberOfStories"
  | "setNumberOfParkingSpaces"
  | "setStreetAddress"
  | "setCity"
  | "setState"
  | "setZipCode"
  | "toggleFeature"
  | "addPhotos"
  | "removePhoto"
  | "setThumbnailId"
  | "setDraftId"
  | "loadDraft"
  | "reset"
> = {
  addressQuery: "",
  confirmedAddress: null,
  confirmedCoords: null,

  propertyType: null,
  bedrooms: null,
  fullBaths: null,
  halfBaths: null,
  quarterBaths: null,
  livingAreaSqft: null,
  lotSizeAcres: null,
  yearBuilt: null,
  hoaDuesMonthly: null,
  basementSqft: null,
  garageSqft: null,
  price: null,
  description: "",

  contactPhoneCountryCode: "+1",
  contactPhoneNumber: null,

  numberOfRooms: null,
  numberOfStories: null,
  numberOfParkingSpaces: null,

  streetAddress: "",
  city: "",
  state: "",
  zipCode: "",

  features: {
    appliances: [],
    basement: [],
    floorCovering: [],
    rooms: [],
    indoorFeatures: [],
    coolingType: [],
    heatingType: [],
    heatingFuel: [],
    buildingAmenities: [],
    architecturalStyle: [],
    exterior: [],
    outdoorAmenities: [],
    roof: [],
    view: [],
    parking: [],
  },

  photos: {
    interior: [],
    exterior: [],
    neighbourhood: [],
  },
  thumbnailId: null,
  draftId: null,
};

export const usePostPropertyStore = create<PostPropertyState>()((set) => ({
      ...initialState,

      setAddressQuery: (v) => set({ addressQuery: v }),
      setConfirmedAddress: (v) => set({ confirmedAddress: v }),
      setConfirmedCoords: (v) => set({ confirmedCoords: v }),

      setPropertyType: (v) => set({ propertyType: v }),
      setBedrooms: (v) => set({ bedrooms: v }),
      setFullBaths: (v) => set({ fullBaths: v }),
      setHalfBaths: (v) => set({ halfBaths: v }),
      setQuarterBaths: (v) => set({ quarterBaths: v }),
      setLivingAreaSqft: (v) => set({ livingAreaSqft: v }),
      setLotSizeAcres: (v) => set({ lotSizeAcres: v }),
      setYearBuilt: (v) => set({ yearBuilt: v }),
      setHoaDuesMonthly: (v) => set({ hoaDuesMonthly: v }),
      setBasementSqft: (v) => set({ basementSqft: v }),
      setGarageSqft: (v) => set({ garageSqft: v }),
      setPrice: (v) => set({ price: v }),
      setDescription: (v) => set({ description: v }),

      setContactPhoneCountryCode: (v) => set({ contactPhoneCountryCode: v }),
      setContactPhoneNumber: (v) => set({ contactPhoneNumber: v }),

      setNumberOfRooms: (v) => set({ numberOfRooms: v }),
      setNumberOfStories: (v) => set({ numberOfStories: v }),
      setNumberOfParkingSpaces: (v) => set({ numberOfParkingSpaces: v }),

      setStreetAddress: (v) => set({ streetAddress: v }),
      setCity: (v) => set({ city: v }),
      setState: (v) => set({ state: v }),
      setZipCode: (v) => set({ zipCode: v }),

      toggleFeature: (group, value) =>
        set((state) => {
          const singleSelectGroups: FeatureGroupKey[] = [
            "basement",
            "coolingType",
            "heatingType",
            "heatingFuel",
            "architecturalStyle",
            "roof",
            "view",
          ];
          const current = state.features[group] ?? [];
          const next = singleSelectGroups.includes(group)
            ? current.includes(value)
              ? []
              : [value]
            : current.includes(value)
              ? current.filter((v) => v !== value)
              : [...current, value];
          return { features: { ...state.features, [group]: next } };
        }),

      addPhotos: (category, items) =>
        set((state) => {
          const nextPhotos = {
            ...state.photos,
            [category]: [...(state.photos[category] ?? []), ...items],
          };
          // Automatically set first photo as thumbnail if none is set
          let nextThumbnailId = state.thumbnailId;
          if (!nextThumbnailId) {
            const allPhotos = [
              ...(nextPhotos.interior ?? []),
              ...(nextPhotos.exterior ?? []),
              ...(nextPhotos.neighbourhood ?? []),
            ];
            if (allPhotos.length > 0) {
              nextThumbnailId = allPhotos[0].id;
            }
          }
          return { photos: nextPhotos, thumbnailId: nextThumbnailId };
        }),
      removePhoto: (category, id) =>
        set((state) => {
          const nextPhotos = {
            ...state.photos,
            [category]: (state.photos[category] ?? []).filter((p) => p.id !== id),
          };
          let nextThumbnailId = state.thumbnailId;
          if (nextThumbnailId === id) {
            const allPhotos = [
              ...(nextPhotos.interior ?? []),
              ...(nextPhotos.exterior ?? []),
              ...(nextPhotos.neighbourhood ?? []),
            ];
            nextThumbnailId = allPhotos.length > 0 ? allPhotos[0].id : null;
          }
          return { photos: nextPhotos, thumbnailId: nextThumbnailId };
        }),
      setThumbnailId: (id) => set({ thumbnailId: id }),
      setDraftId: (id) => set({ draftId: id }),

      loadDraft: (draft) => set({ ...draft }),

      reset: () => set({ ...initialState }),
    }));
