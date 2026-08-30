import client from "@/lib/ApolloClient";
import { propertiesQuery, propertiesCountQuery, mapPropertiesQuery, propertyQuery, bookmarkedPropertiesQuery, togglePropertyBookmarkMutation } from "@/lib/graphql/propertyQueries";
import { createPropertyMutation, uploadPropertyImagesMutation } from "@/lib/graphql/propertyMutations";
import type {
  PropertyFilters as GqlPropertyFilters,
  Property as GqlProperty,
  PropertyListing,
  PropertyListingPage,
  MapPropertyMarker,
  User as GqlUser,
  CreatePropertyInput,
} from "@/lib/graphql/graphql.schema";
import { Property, PropertyAddress } from "@/types/property";

type PropertiesQueryResponse = {
  properties: PropertyListingPage;
};

type MapPropertiesQueryResponse = {
  mapProperties: MapPropertyMarker[];
};

type PropertyQueryResponse = {
  property: GqlProperty | null;
};

type BookmarkedPropertiesResponse = {
  bookmarkedProperties: PropertyListing[];
};

type ToggleBookmarkResponse = {
  togglePropertyBookmark: GqlUser;
};

export type PropertyFilters = GqlPropertyFilters;

const defaultEmptyPropertyAddress: PropertyAddress = {};

function mapListingToUi(item: PropertyListing | GqlProperty): Property {
  const rawPhotos = (item as any).photos ?? [];

  const allPhotos = (Array.isArray(rawPhotos) ? rawPhotos : [])
    .map((p) => {
      const url = typeof p === "string" ? p : p?.url;
      if (typeof url === "string") {
        return url.replace(/[`'"]/g, "").trim();
      }
      return null;
    })
    .filter((url): url is string => Boolean(url));

  const firstPhoto = allPhotos.length > 0 ? allPhotos[0] : null;

  const cityParts = [
    item.address?.city ?? "",
    item.address?.state ?? "",
  ].filter(Boolean);
  const city = cityParts.join(", ");

  // Fallback field names for MLS data if needed
  const rawItem = item as any;
  const mlsData = rawItem.mlsData ?? {};

  const bedsValue = Number(item.noOfBedrooms ?? rawItem.bedrooms ?? mlsData.bedrooms ?? mlsData.noOfBedrooms ?? 0);
  const bathsValue =
    Number(item.noOfFullBathRooms ?? rawItem.fullBathrooms ?? mlsData.fullBathrooms ?? mlsData.noOfFullBathRooms ?? 0) +
    Number(item.noOf12BathRooms ?? rawItem.halfBathrooms ?? mlsData.halfBathrooms ?? mlsData.noOf12BathRooms ?? 0);
  const sqftValue = Number(item.livingArea ?? rawItem.sqft ?? rawItem.squareFootage ?? mlsData.livingArea ?? mlsData.sqft ?? 0);

  const latitudeValue = Number(item.address?.coordinates?.lat ?? rawItem.latitude ?? mlsData.latitude ?? mlsData.lat ?? 0) || undefined;
  const longitudeValue = Number(item.address?.coordinates?.lng ?? rawItem.longitude ?? mlsData.longitude ?? mlsData.lng ?? 0) || undefined;


  return {
    id: item.id ?? "",
    title: item.title ?? "",
    description: (item as GqlProperty).description ?? rawItem.summary ?? rawItem.remarks ?? mlsData.description ?? mlsData.remarks ?? "",
    price: item.price ?? 0,
    originalPrice: item.price ?? 0,
    address: item.address ?? defaultEmptyPropertyAddress,
    streetAddress: item.address?.streetAddress ?? rawItem.streetAddress ?? mlsData.streetAddress ?? "",
    city: city || (item.address?.city ?? rawItem.city ?? mlsData.city ?? ""),
    neighborhood: "",
    type: item.propertyType ?? "",
    beds: bedsValue,
    baths: bathsValue,
    sqft: sqftValue,
    image: firstPhoto,
    images: allPhotos,
    photos: allPhotos,
    isNew: false,
    isFavorite: false,
    latitude: latitudeValue,
    longitude: longitudeValue,
    matchReasons: [],
    isMls: item.isMls ?? false,
    standardStatus: (item as GqlProperty).standardStatus ?? rawItem.standardStatus ?? undefined,
    listingContractDate: rawItem.listingContractDate ?? undefined,
    closeDate: rawItem.closeDate ?? undefined,
    yearBuilt: (item as GqlProperty).yearBuilt ?? undefined,
    propertyType: item.propertyType ?? "",
    propertySubType: (item as GqlProperty).propertySubType ?? undefined,
    createdBy: item.createdBy ?? "",
    activeContractId: (item as GqlProperty).activeContractId ?? undefined,
    noOfFullBathRooms: item.noOfFullBathRooms ?? 0,
    noOf12BathRooms: item.noOf12BathRooms ?? 0,
    livingArea: sqftValue,
    noOfBedrooms: bedsValue,
    listAgentName: (item as GqlProperty).listAgentName ?? undefined,
    listAgentEmail: (item as GqlProperty).listAgentEmail ?? undefined,
    listAgentPhone: (item as GqlProperty).listAgentPhone ?? undefined,
    daysOnMarket: (item as GqlProperty).daysOnMarket ?? undefined,
    parkingFeatures: ((item as GqlProperty).parkingFeatures ?? []).filter(
      (t): t is string => Boolean(t),
    ),
    patioAndPorchFeatures: (
      (item as GqlProperty).patioAndPorchFeatures ?? []
    ).filter((t): t is string => Boolean(t)),
    fireplacesTotal: (item as GqlProperty).fireplacesTotal ?? undefined,
    heating: ((item as GqlProperty).heating ?? []).filter(
      (t): t is string => Boolean(t),
    ),
    cooling: ((item as GqlProperty).cooling ?? []).filter(
      (t): t is string => Boolean(t),
    ),
    appliances: ((item as GqlProperty).appliances ?? []).filter(
      (t): t is string => Boolean(t),
    ),
    roomsTotal: (item as GqlProperty).roomsTotal ?? undefined,
    basement: ((item as GqlProperty).basement ?? []).filter(
      (t): t is string => Boolean(t),
    ),
    lotSizeAcres: (item as GqlProperty).lotSizeAcres ?? undefined,
    lotSizeSource: (item as GqlProperty).lotSizeSource ?? undefined,
    constructionMaterials: (
      (item as GqlProperty).constructionMaterials ?? []
    ).filter((t): t is string => Boolean(t)),
    taxAnnualAmount: (item as GqlProperty).taxAnnualAmount ?? undefined,
    view: ((item as GqlProperty).view ?? []).filter(
      (t): t is string => Boolean(t),
    ),
    garageSpaces: (item as GqlProperty).garageSpaces ?? undefined,
    stories: (item as GqlProperty).stories ?? undefined,
  };
}

function mapMarkerToUi(item: MapPropertyMarker): Property {
  const photos = (Array.isArray(item.photos) ? item.photos : [])
    .filter((url): url is string => Boolean(url))
    .map((url) => url.replace(/[`'"]/g, "").trim())
    .filter(Boolean);
  const beds = Number(item.noOfBedrooms ?? 0);
  const baths =
    Number(item.noOfFullBathRooms ?? 0) + Number(item.noOf12BathRooms ?? 0);
  const sqft = Number(item.livingArea ?? 0);
  const cityParts = [
    item.address?.city ?? "",
    item.address?.state ?? "",
  ].filter(Boolean);

  return {
    id: item.id,
    title: item.title ?? "",
    price: item.price ?? 0,
    originalPrice: item.price ?? 0,
    address: item.address ?? defaultEmptyPropertyAddress,
    streetAddress: item.address?.streetAddress ?? "",
    city: cityParts.join(", ") || (item.address?.city ?? ""),
    neighborhood: "",
    type: item.propertyType ?? "",
    beds,
    baths,
    sqft,
    livingArea: sqft,
    noOfBedrooms: beds,
    noOfFullBathRooms: item.noOfFullBathRooms ?? 0,
    noOf12BathRooms: item.noOf12BathRooms ?? 0,
    propertyType: item.propertyType ?? "",
    image: photos[0] ?? null,
    images: photos,
    photos,
    isNew: false,
    isFavorite: false,
    latitude: item.address?.coordinates?.lat ?? undefined,
    longitude: item.address?.coordinates?.lng ?? undefined,
    matchReasons: [],
    isMls: item.isMls ?? false,
  };
}

export class PropertyService {
  async list(filters?: PropertyFilters) {
    const result = await client.query<PropertiesQueryResponse>({
      query: propertiesQuery,
      variables: { filters: filters ?? undefined },
      fetchPolicy: "network-only",
    });

    const page = result.data?.properties;

    const items: Property[] = (page?.data ?? [])
      .filter((item): item is PropertyListing => Boolean(item))
      .map(mapListingToUi);
    return {
      items,
      pageInfo: {
        total: page?.total ?? null,
        page: page?.page ?? 1,
        totalPages: page?.totalPages ?? null,
        hasMore: page?.hasMore ?? false,
      },
    };
  }

  async count(filters?: PropertyFilters) {
    const result = await client.query<{ propertiesCount: number }>({
      query: propertiesCountQuery,
      variables: { filters: filters ?? undefined },
      fetchPolicy: "network-only",
    });
    return result.data?.propertiesCount ?? 0;
  }

  async mapProperties(filters?: PropertyFilters) {
    // no-cache skips Apollo normalization, which is a large cost for hundreds of markers.
    const result = await client.query<MapPropertiesQueryResponse>({
      query: mapPropertiesQuery,
      variables: { filters: filters ?? undefined },
      fetchPolicy: "no-cache",
    });

    return (result.data?.mapProperties ?? []).map(mapMarkerToUi);
  }

  async getById(id: string, isMls?: boolean): Promise<{ item: Property | null }> {
    const result = await client.query<PropertyQueryResponse>({
      query: propertyQuery,
      variables: { id, isMls },
      fetchPolicy: "cache-first",
    });

    const gqlProperty = result.data?.property;
    if (!gqlProperty) return { item: null };

    console.log(gqlProperty, "property")
    // Since GqlProperty is compatible with PropertyListing for our mapping purposes
    return { item: mapListingToUi(gqlProperty) };
  }

  async getBookmarkedProperties() {
    const result = await client.query<BookmarkedPropertiesResponse>({
      query: bookmarkedPropertiesQuery,
      fetchPolicy: "network-only",
    });

    const items: Property[] = (result.data?.bookmarkedProperties ?? [])
      .filter((item): item is PropertyListing => Boolean(item))
      .map(mapListingToUi);

    return { items };
  }

  async toggleBookmark(propertyId: string) {
    const result = await client.mutate<ToggleBookmarkResponse>({
      mutation: togglePropertyBookmarkMutation,
      variables: { propertyId },
    });
    return result.data?.togglePropertyBookmark;
  }

  async createProperty(input: CreatePropertyInput) {
    const result = await client.mutate<{ createProperty: GqlProperty }>({
      mutation: createPropertyMutation,
      variables: { input },
    });
    return result.data?.createProperty ?? null;
  }

  async uploadPropertyImages(propertyId: string, images: string[]) {
    const result = await client.mutate<{ uploadPropertyImages: GqlProperty }>({
      mutation: uploadPropertyImagesMutation,
      variables: { propertyId, images },
    });
    return result.data?.uploadPropertyImages ?? null;
  }
}

export const propertyService = new PropertyService();
