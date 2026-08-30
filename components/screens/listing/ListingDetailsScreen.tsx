import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  CalendarDays,
  Upload,
  UserRound,
  Wrench,
} from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import AgentInfoIcon from "@/assets/icons/listing/AgentInfoIcon";
import BuildingIcon from "@/assets/icons/listing/BuildingIcon";
import ExteriorIcon from "@/assets/icons/listing/ExteriorIcon";
import HOAIcon from "@/assets/icons/listing/HOAIcon";
import HomeIcon from "@/assets/icons/listing/HomeIcon";
import InteriorIcon from "@/assets/icons/listing/InteriorIcon";
import LotInfoIcon from "@/assets/icons/listing/LotInfoIcon";
import TagIcon from "@/assets/icons/listing/TagIcon";
import HomeDetailsAccordion, {
  type HomeDetailsSection,
} from "@/components/screens/listing/components/HomeDetailsAccordion";
import ListingInfo from "@/components/screens/listing/components/ListingInfo";
import ListingDetailsHero from "@/components/screens/listing/components/ListingDetailsHero";
import ListingMapSection from "@/components/screens/listing/components/ListingMapSection";
import ListingDetailsHeroSkeleton from "@/components/screens/listing/components/skeletom/ListingDetailsHeroSkeleton";
import ListingInfoSkeleton from "@/components/screens/listing/components/skeletom/ListingInfoSkeleton";
import ListingMapSectionSkeleton from "@/components/screens/listing/components/skeletom/ListingMapSectionSkeleton";
import HomeDetailsAccordionSkeleton from "@/components/screens/listing/components/skeletom/HomeDetailsAccordionSkeleton";
import { StatusBar } from "expo-status-bar";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { propertyService } from "@/lib/services/propertyService";
import { contractService } from "@/lib/services/contractService";
import { clientAgentService } from "@/lib/services/clientAgentService";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useAuthStore } from "@/store/useAuthStore";
import { useRecentlyViewedStore } from "@/store/useRecentlyViewedStore";
import { useUser } from "@/contexts";
import { FavoritePlace } from "@/lib/graphql/graphql.schema";
import ListingLifestyleSummary from "./components/ListingLifestyleSummary";
import LifestyleModal from "./components/LifestyleModal";
import { getCommuteTime } from "@/utils/func/google-map";
import {
  FavoritePlaceCommuteItem,
  calculateFitScore,
} from "./components/lifestyleHelpers";
import { getListingHistoryLabel } from "@/utils/listingHistory";

export default function ListingDetailsScreen() {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const { user } = useUser();
  const [isLifestyleModalVisible, setIsLifestyleModalVisible] = useState(false);
  const params = useLocalSearchParams<{ id?: string; isMls?: string }>();
  const id = params.id ? (params.id as string) : undefined;
  const isMls = params.isMls === "true";
  const { isBookmarked } = useBookmarks();
  const addViewed = useRecentlyViewedStore((s) => s.addViewed);
  const scrollRef = useRef<ScrollView>(null);
  const homeDetailsYRef = useRef(0);
  const { userId,  isGuest } = useAuthStore();
  const queryClient = useQueryClient();

  const favoritePlaces = (user?.userDetails?.favoritePlaces?.filter(Boolean) ??
    []) as FavoritePlace[];

  const { data: assignedAgentInfo } = useQuery({
    queryKey: ["myAssignedAgent", userId, "listing"],
    queryFn: () => clientAgentService.getMyAssignedAgent(),
    enabled: !!userId && !isGuest,
  });

  const assignedAgentName = assignedAgentInfo
    ? `${assignedAgentInfo.agent.firstName ?? ""} ${assignedAgentInfo.agent.lastName ?? ""}`.trim()
    : null;

  const { data: listing, isLoading } = useQuery({
    queryKey: ["property", id, "listing", isMls],
    queryFn: async () => {
      console.log("Fetching property for id:", id, "isMls:", isMls);
      const result = await propertyService.getById(id as string, isMls);
      const data = result.item;

      if (!data) {
        console.log("No property data found for id:", id);
        return null;
      }

      return {
        ...data,
        isFavorite: isBookmarked(data.id ?? ""),
      };
    },
  });

  useEffect(() => {
    if (listing?.id) {
      addViewed(listing);
    }
  }, [listing?.id, addViewed]);

  const { data: propertyContract } = useQuery({
    queryKey: ["contract", "property", id],
    queryFn: async () => contractService.getContractByProperty(id as string),
    enabled: !!id && !isGuest,
  });

  const contractId = listing?.activeContractId ?? propertyContract?.id ?? null;

  const { mutate: markUnderContract, isPending: isMarkingUnderContract } =
    useMutation({
      mutationFn: async () => {
        if (!id) throw new Error("Property is missing");
        return await contractService.markPropertyUnderContract({
          propertyId: id,
        });
      },
      onSuccess: (contract) => {
        if (!contract) return;
        queryClient.invalidateQueries({
          queryKey: ["property", id, "listing", isMls],
        });
        queryClient.invalidateQueries({ queryKey: ["contract", "property", id] });
        Toast.show({
          type: "success",
          text1: "Marked under contract",
          text2: "You can now upload your contract document.",
        });
        router.push({
          pathname: "/contracts/[contractId]",
          params: { contractId: contract.id },
        });
      },
      onError: (error: any) => {
        Toast.show({
          type: "error",
          text1: "Failed to mark under contract",
          text2: error?.message || "Please try again.",
        });
      },
    });

  const { data: commutes, isLoading: isCommutesLoading } = useQuery<
    FavoritePlaceCommuteItem[]
  >({
    queryKey: [
      "commute-times",
      listing?.latitude,
      listing?.longitude,
      favoritePlaces.map(
        (place) =>
          place.id ??
          place.name ??
          `${place.coordinates?.lat ?? "no-lat"}:${place.coordinates?.lng ?? "no-lng"}`,
      ),
    ],
    queryFn: async () => {
      if (
        listing?.latitude == null ||
        listing?.longitude == null ||
        favoritePlaces.length === 0
      ) {
        return [];
      }

      const origin = { lat: listing.latitude, lng: listing.longitude };

      const results = await Promise.all(
        favoritePlaces.map(async (place) => {
          const placeLat = place.coordinates?.lat;
          const placeLng = place.coordinates?.lng;
          if (placeLat == null || placeLng == null) {
            return {
              id: place.id ?? null,
              name: place.name ?? null,
              category: place.category ?? null,
              commute: null,
            };
          }

          const commute = await getCommuteTime(
            origin,
            { lat: placeLat, lng: placeLng },
          );

          return {
            id: place.id ?? null,
            name: place.name ?? null,
            category: place.category ?? null,
            commute,
          };
        })
      );

      return results;
    },
    enabled:
      listing?.latitude != null &&
      listing?.longitude != null &&
      favoritePlaces.length > 0,
  });

  // null means "no score to show" — still loading, no favorite places, or
  // nothing we could measure. The UI renders a neutral state for it rather
  // than a low score, which would wrongly read as "this home is a bad fit".
  const fitScore = useMemo(() => {
    if (isCommutesLoading) return null;
    return calculateFitScore(commutes);
  }, [commutes, isCommutesLoading]);

  const beds = listing?.beds ?? 0;
  const baths = listing?.baths ?? 0;
  const sqft = listing?.sqft ?? 0;
  const price = listing?.price ?? 0;
  const originalPrice = listing?.originalPrice ?? price;
  const showPriceDrop = originalPrice > price;

  const status = listing?.propertyType || "ForSale";
  const formattedStatus = status.replace(/([A-Z])/g, " $1").trim();

  /**
   * Only populated for a home whose listing cycle has closed. A relisted home
   * never reaches here — the server supersedes the older cycle — so this is
   * always the property's most recent listing.
   */
  const listingHistory = useMemo(
    () =>
      getListingHistoryLabel({
        standardStatus: listing?.standardStatus,
        closeDate: listing?.closeDate,
        listingContractDate: listing?.listingContractDate,
        isMls: listing?.isMls,
        isActive: (listing as { isActive?: boolean | null })?.isActive,
      }),
    [listing],
  );

  const isRental = useMemo(() => {
    const pt = listing?.propertyType ?? "";
    return (
      pt === "ForRent" ||
      pt === "ResidentialLease" ||
      pt === "CommercialLease"
    );
  }, [listing?.propertyType]);

  console.log(
    isRental,
    "isRental",
    listing?.propertyType,
  );

  const homeDetailsSections = useMemo<HomeDetailsSection[]>(
    () => [
      {
        key: "activeStatus",
        title: "Active Status",
        Icon: HomeIcon,
        groups: [
          {
            title: "Status",
            items: [
              { label: "Listing status", value: listing?.standardStatus ?? "—" },
              {
                label: "Days on market",
                value:
                  listing?.daysOnMarket != null
                    ? String(listing.daysOnMarket)
                    : "—",
              },
              // A home whose only listing cycle has closed still shows — a
              // relisted one never gets here, its old cycle is superseded
              // server-side. Say when it was last listed and sold so it does
              // not read as a live listing.
              ...(listingHistory.listedOn
                ? [{ label: "Last listed", value: listingHistory.listedOn }]
                : []),
              ...(listingHistory.soldOn
                ? [{ label: "Last sold", value: listingHistory.soldOn }]
                : []),
            ],
          },
        ],
      },
      {
        key: "interiorFeatures",
        title: "Interior Features",
        Icon: InteriorIcon,
        groups: [
          {
            title: "Interior Detail",
            items: [
              {
                label: "Basement",
                value:
                  (listing?.basement ?? []).filter(Boolean).join(", ") || "—",
              },
              {
                label: "Number of rooms",
                value:
                  listing?.roomsTotal != null
                    ? String(listing.roomsTotal)
                    : "—",
              },
            ],
          },
          {
            title: "Beds and Bath",
            items: [
              { label: "Number of bedrooms", value: `${beds}` },
              {
                label: "Number of bathrooms (full)",
                value: `${listing?.noOfFullBathRooms ?? 0}`,
              },
              {
                label: "Number of bathrooms (half)",
                value: `${listing?.noOf12BathRooms ?? 0}`,
              },
            ],
          },
          {
            title: "Appliances & Utilities",
            items: (listing?.appliances?.length
              ? listing.appliances
              : ["—"]
            ).map((label) => ({ label: label ?? "—" })),
          },
          {
            title: "Heating & Cooling",
            items: [
              {
                label: "Cooling",
                value:
                  (listing?.cooling ?? []).filter(Boolean).join(", ") || "—",
              },
              {
                label: "Heating",
                value:
                  (listing?.heating ?? []).filter(Boolean).join(", ") || "—",
              },
            ],
          },
          {
            title: "Fireplace & Spa",
            items: [
              {
                label: "Number of fireplaces",
                value:
                  listing?.fireplacesTotal != null
                    ? String(listing.fireplacesTotal)
                    : "—",
              },
            ],
          },
        ],
      },
      {
        key: "exteriorFeatures",
        title: "Exterior Features",
        Icon: ExteriorIcon,
        groups: [
          {
            title: "Outdoor",
            items: [
              {
                label: "Parking",
                value:
                  (listing?.parkingFeatures ?? [])
                    .filter(Boolean)
                    .join(", ") || "—",
              },
              {
                label: "Patio and Porch",
                value:
                  (listing?.patioAndPorchFeatures ?? [])
                    .filter(Boolean)
                    .join(", ") || "—",
              },
              {
                label: "Garage Spaces",
                value:
                  listing?.garageSpaces != null ? String(listing.garageSpaces) : "—",
              }
            ],
          },
        ],
      },
      {
        key: "priceStatus",
        title: "Price",
        Icon: TagIcon,
        groups: [
          {
            title: "Pricing",
            items: [
              { label: "List price", value: `$${price.toLocaleString()}` },
              { label: "Original List Price", value: `$${originalPrice.toLocaleString()}` },
            ],
          },
        ],
      },
      {
        key: "agentInformation",
        title: "Agent Information",
        Icon: AgentInfoIcon,
        groups: [
          {
            title: "Agent",
            items: [
              { label: "Name", value: listing?.listAgentName ?? "—" },
              { label: "Phone", value: listing?.listAgentPhone ?? "—" },
              { label: "Email", value: listing?.listAgentEmail ?? "—" },
            ],
          },
        ],
      },
      {
        key: "building",
        title: "Building",
        Icon: BuildingIcon,
        groups: [
          {
            title: "Structure",
            items: [
              { label: "Year built", value: `${listing?.yearBuilt ?? "—"}` },
              {
                label: "Construction Materials",
                value:
                  (listing?.constructionMaterials ?? [])
                    .filter(Boolean)
                    .join(", ") || "—",
              },
              {
                label: "Stories",
                value:
                  listing?.stories != null ? String(listing.stories) : "—",
              },
              {
                label: "View",
                value:
                  (listing?.view ?? []).filter(Boolean).join(", ") || "—",
              },
            ],
          },
        ],
      },
      {
        key: "taxInformation",
        title: "Tax Information",
        Icon: HOAIcon,
        groups: [
          {
            title: "Tax Information",
            items: [
              {
                label: "Tax Annual Amount",
                value:
                  listing?.taxAnnualAmount != null
                    ? `$${listing.taxAnnualAmount.toLocaleString()}`
                    : "—",
              },
            ],
          },
        ],
      },
      {
        key: "lotInformation",
        title: "Lot Information",
        Icon: LotInfoIcon,
        groups: [
          {
            title: "Lot",
            items: [
              {
                label: "Lot Size",
                value:
                  listing?.lotSizeAcres != null
                    ? `${listing.lotSizeAcres} Acres`
                    : "—",
              },
              {
                label: "Lot Size Source",
                value: listing?.lotSizeSource || "—",
              },
            ],
          },
        ],
      },
      {
        key: "listingInformation",
        title: "Listing Information",
        Icon: HomeIcon,
        groups: [
          {
            title: "Listing",
            items: [
              { label: "Listing ID", value: listing?.id ?? "—" },
            ],
          },
        ],
      },
    ],
    [
      beds,
      baths,
      listing,
      originalPrice,
      price,
      sqft,
      showPriceDrop,
      formattedStatus,
      listingHistory.listedOn,
      listingHistory.soldOn,
    ],
  );

  if (!id) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <CustomText className="text-black font-semibold" size={18}>
          Listing not found
        </CustomText>
        <Pressable
          className="mt-6 px-5 py-3 rounded-[16px] bg-black"
          onPress={() => router.back()}
        >
          <CustomText className="text-white font-semibold" size={16}>
            Go back
          </CustomText>
        </Pressable>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-white">
        <StatusBar style="dark" />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottom + hp(14) }}
        >
          <ListingDetailsHeroSkeleton
            height={hp(42)}
            topPadding={top + hp(1.5)}
          />
          <ListingInfoSkeleton />
          <ListingMapSectionSkeleton />
          <HomeDetailsAccordionSkeleton />
        </ScrollView>
      </View>
    );
  }

  if (!listing) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <CustomText className="text-black font-semibold" size={18}>
          Listing not found
        </CustomText>
        <Pressable
          className="mt-6 px-5 py-3 rounded-[16px] bg-black"
          onPress={() => router.back()}
        >
          <CustomText className="text-white font-semibold" size={16}>
            Go back
          </CustomText>
        </Pressable>
      </View>
    );
  }

  const onViewAllPress = () => {
    scrollRef.current?.scrollTo({ y: homeDetailsYRef.current, animated: true });
  };
  const isOwner = listing?.createdBy === userId;

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: isGuest ? bottom + hp(14) : bottom + hp(22),
        }}
      >
        <ListingDetailsHero
          propertyId={id}
          isFavorite={listing?.isFavorite ?? false}
          images={listing?.images ?? []}
          height={hp(42)}
          topPadding={top + hp(1.5)}
          onBackPress={() => router.back()}
          isMls={isMls}
          onManageContract={
            propertyContract?.id
              ? () =>
                  router.push({
                    pathname: "/contracts/[contractId]",
                    params: { contractId: propertyContract.id },
                  })
              : undefined
          }
        />

        <ListingInfo
          listing={{
            ...listing,
            address: listing?.streetAddress ?? "",
            yearBuilt: listing?.yearBuilt ?? undefined,
            description: listing?.description ?? undefined,
          }}
          onViewAllPress={onViewAllPress}
        />

        {listing.latitude && listing.longitude && !isGuest && (
          <ListingLifestyleSummary
            propertyLocation={{ lat: listing.latitude, lng: listing.longitude }}
            favoritePlaces={favoritePlaces}
            commutes={commutes || []}
            fitScore={fitScore}
            isLoading={isCommutesLoading}
            onPressSummary={() => setIsLifestyleModalVisible(true)}
          />
        )}

        {listing.latitude && listing.longitude ? (
          <ListingMapSection
            listingId={listing.id}
            address={listing.streetAddress ?? ""}
            city={listing.city}
            latitude={listing.latitude}
            longitude={listing.longitude}
            favoritePlaces={favoritePlaces}
          />
        ) : null}
        {/* <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/search" as unknown as Href)}
          className="mx-5 mt-6 flex-row items-center rounded-full bg-[#E8EEFF]  p-4"
        >
          <View className="flex-row items-center">
            <Image
              source={imageSource}
              className="w-8 h-8 rounded-full border-2 border-white bg-gray-100"
              resizeMode="cover"
            />
            <Image
              source={imageSource}
              style={{ marginLeft: -12 }}
              className="w-8 h-8 rounded-full border-2 border-white bg-gray-100"
              resizeMode="cover"
            />
            <Image
              source={imageSource}
              style={{ marginLeft: -12 }}
              className="w-8 h-8 rounded-full border-2 border-white bg-gray-100"
              resizeMode="cover"
            />
          </View>

          <CustomText
            className="ml-4 flex-1 text-[#1F4FFF] font-semibold tracking-tight"
            size={15}
          >
            List of 200+ contractors.
          </CustomText>

          <ArrowRight size={22} color="#1F4FFF" />
        </Pressable> */}

        <View
          onLayout={(e) => {
            homeDetailsYRef.current = e.nativeEvent.layout.y;
          }}
        >
          <HomeDetailsAccordion sections={homeDetailsSections} />
        </View>
      </ScrollView>

      {!isOwner && (
        <View
          style={{ paddingBottom: bottom + hp(1) }}
          className="absolute left-0 w-full gap-3 right-0 bottom-0 px-5 bg-white border-t border-black/10 pt-4"
        >
          {isGuest ? (
            <CustomButton
              label="Sign Up"
              onPress={() => {
                router.navigate("/(auth)/create-account");
              }}
              className="mb-0 w-full"
            />
          ) : (
            <View className="flex-row items-stretch gap-2 w-full">
              <View className="flex-1 min-w-0">
                <CustomButton
                  onPress={() => {
                    const propertyAddress = [
                      listing?.streetAddress,
                      listing?.city,
                    ]
                      .filter(Boolean)
                      .join(", ");

                    router.navigate({
                      pathname: "/contact-agent",
                      params: {
                        id: listing?.id,
                        isMls: String(listing?.isMls ?? false),
                        agentName: assignedAgentName || "Your Agent",
                        propertyAddress,
                        listAgentName: listing?.listAgentName || "",
                      },
                    });
                  }}
                  height={56}
                  className="mb-0 w-full rounded-2xl bg-transparent border border-primary px-1"
                  accessibilityLabel="Contact agent"
                >
                  <View className="items-center justify-center gap-1">
                    <UserRound size={18} color="#0039FF" strokeWidth={2} />
                    <CustomText
                      className="text-primary font-semibold tracking-tight"
                      size={12}
                    >
                      {assignedAgentName ? "Your Agent" : "Agent"}
                    </CustomText>
                  </View>
                </CustomButton>
              </View>

              <View className="flex-1 min-w-0">
                <CustomButton
                  onPress={() => {
                    router.navigate({
                      pathname: "/tour",
                      params: {
                        id: listing?.id,
                        isMls: String(listing?.isMls ?? false),
                      },
                    });
                  }}
                  height={56}
                  className="mb-0 w-full rounded-2xl bg-transparent border border-primary px-1"
                  accessibilityLabel="Book a tour"
                >
                  <View className="items-center justify-center gap-1">
                    <CalendarDays size={18} color="#0039FF" strokeWidth={2} />
                    <CustomText
                      className="text-primary font-semibold tracking-tight"
                      size={12}
                    >
                      Tour
                    </CustomText>
                  </View>
                </CustomButton>
              </View>

              <View className="flex-1 min-w-0">
                <CustomButton
                  onPress={() => {
                    router.navigate({
                      pathname: "/inspection/schedule",
                      params: {
                        propertyId: listing?.id,
                        id: listing?.id,
                      },
                    });
                  }}
                  height={56}
                  className="mb-0 w-full rounded-2xl bg-transparent border border-primary px-1"
                  accessibilityLabel="Schedule inspection"
                >
                  <View className="items-center justify-center gap-1">
                    <Wrench size={18} color="#0039FF" strokeWidth={2} />
                    <CustomText
                      className="text-primary font-semibold tracking-tight"
                      size={12}
                    >
                      Inspect
                    </CustomText>
                  </View>
                </CustomButton>
              </View>

              {!contractId && (
                <View className="flex-1 min-w-0">
                  <CustomButton
                    onPress={() => markUnderContract()}
                    disabled={isMarkingUnderContract}
                    height={56}
                    className="mb-0 w-full rounded-2xl bg-transparent border border-primary px-1"
                    accessibilityLabel="Mark under contract"
                  >
                    {isMarkingUnderContract ? (
                      <ActivityIndicator size="small" color="#0039FF" />
                    ) : (
                      <View className="items-center justify-center gap-1">
                        <Upload size={18} color="#0039FF" strokeWidth={2} />
                        <CustomText
                          className="text-primary font-semibold tracking-tight"
                          size={12}
                        >
                          Contract
                        </CustomText>
                      </View>
                    )}
                  </CustomButton>
                </View>
              )}
            </View>
          )}

          {!isGuest && listing?.isMls && listing?.listAgentName ? (
            <Pressable
              onPress={() => {
                const propertyAddress = [listing?.streetAddress, listing?.city]
                  .filter(Boolean)
                  .join(", ");
                router.navigate({
                  pathname: "/contact-agent",
                  params: {
                    id: listing?.id,
                    isMls: "true",
                    mode: "listing",
                    listAgentName: listing.listAgentName || "",
                    agentName: listing.listAgentName || "Listing Agent",
                    propertyAddress,
                  },
                });
              }}
              className="mt-3 items-center py-2"
            >
              <CustomText className="text-black/50 underline" size={12}>
                Contact Listing Agent ({listing.listAgentName})
              </CustomText>
            </Pressable>
          ) : null}
        </View>
      )}

      {!isGuest && isOwner && (
        <View
          style={{ paddingBottom: bottom + hp(1) }}
          className="absolute left-0 w-full right-0 bottom-0 px-5 bg-white border-t border-black/10 pt-4"
        >
          <CustomButton
            label="Schedule Inspection"
            onPress={() => {
              router.navigate({
                pathname: "/inspection/schedule",
                params: {
                  propertyId: listing?.id,
                  id: listing?.id,
                },
              });
            }}
            className="mb-0 w-full"
          />
        </View>
      )}

      {!isGuest && (
        <LifestyleModal
          visible={isLifestyleModalVisible}
          onClose={() => setIsLifestyleModalVisible(false)}
          property={{
            id: listing.id,
            address: listing.streetAddress ?? "",
            city: listing.city ?? "",
            state: "",
            price: listing.price,
            beds: listing.beds,
            baths: listing.baths,
            latitude: listing.latitude!,
            longitude: listing.longitude!,
            image: listing.images?.[0],
          }}
          favoritePlaces={favoritePlaces}
          commutes={commutes || []}
          fitScore={fitScore}
          isLoading={isCommutesLoading}
        />
      )}
    </View>
  );
}
