import React from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import client from "@/lib/ApolloClient";
import { useQuery } from "@tanstack/react-query";
import { myPropertiesQuery } from "@/lib/graphql/propertyQueries";
import type { PropertyListing } from "@/lib/graphql/graphql.schema";
import CustomText from "@/components/text/CustomText";
import EditOutlineIcon from "@/assets/icons/EditOutlineIcon";
import { router } from "expo-router";
import { draftService, Draft } from "@/lib/services/draftService";

interface DraftItem {
  id: string;
  price: number;
  address: string;
  progress: number;
}

const calculateDraftProgress = (draft: Draft): number => {
  let completedSteps = 0;
  const totalSteps = 4;

  const basicDetailsCompleted =
    draft.propertyType !== null &&
    draft.bedrooms !== null &&
    draft.fullBaths !== null &&
    draft.livingAreaSqft !== null &&
    draft.yearBuilt !== null &&
    draft.price !== null &&
    draft.description.trim() !== "";
  if (basicDetailsCompleted) completedSteps++;

  const locationCompleted =
    draft.streetAddress.trim() !== "" &&
    draft.city.trim() !== "" &&
    draft.state.trim() !== "" &&
    draft.zipCode.trim() !== "" &&
    draft.confirmedAddress !== null &&
    draft.confirmedCoords !== null;
  if (locationCompleted) completedSteps++;

  const featuresCompleted = Object.values(draft.features).some(
    (featureGroup) => featureGroup.length > 0,
  );
  if (featuresCompleted) completedSteps++;

  const photosCompleted =
    (draft.photos.interior.length > 0 ||
      draft.photos.exterior.length > 0 ||
      draft.photos.neighbourhood.length > 0) &&
    draft.thumbnailId !== null;
  if (photosCompleted) completedSteps++;

  return Math.floor((completedSteps / totalSteps) * 100);
};

const DraftsTab = () => {
  const { data: backendDrafts = [], isLoading: isBackendLoading } = useQuery({
    queryKey: ["myProperties", "drafts"],
    queryFn: async () => {
      const res = await client.query<{
        myProperties: PropertyListing[] | null;
      }>({
        query: myPropertiesQuery,
        fetchPolicy: "network-only",
      });
      const items = (res.data?.myProperties ?? []).filter(
        (p): p is PropertyListing => Boolean(p),
      );
      return items.filter((p) => !p.isActive);
    },
  });

  const { data: localDrafts = [], isLoading: isLocalLoading } = useQuery({
    queryKey: ["localDrafts"],
    queryFn: async () => {
      return await draftService.getDrafts();
    },
  });

  const isLoading = isBackendLoading || isLocalLoading;

  if (isLoading) {
    return (
      <View className="py-10 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  }

  const allDrafts: DraftItem[] = [
    ...backendDrafts.map((p) => ({
      id: p.id || "",
      price: p.price ?? 0,
      address: [
        p.address?.streetAddress ?? "",
        [p.address?.city, p.address?.state].filter(Boolean).join(", "),
        p.address?.zipCode ?? "",
      ]
        .filter(Boolean)
        .join("\n"),
      progress: 100,
    })),
    ...localDrafts.map((d) => ({
      id: d.draftId,
      price: Number(d.price?.replace(/,/g, "") || 0),
      address: d.streetAddress || "No address provided",
      progress: calculateDraftProgress(d),
    })),
  ].filter((d) => Boolean(d.id));

  if (allDrafts.length === 0) {
    return (
      <View className="py-10 items-center justify-center">
        <CustomText size="sm" className="text-muted">
          No items in Drafts
        </CustomText>
      </View>
    );
  }

  return (
    <>
      {allDrafts.map((p) => (
        <View key={p.id} className="p-4 border border-border mb-4 rounded-2xl">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1 mr-2">
              <CustomText className="text-gray-900 mb-1 font-bold" size="md">
                ${p.price.toLocaleString()}
              </CustomText>
              <CustomText size="xs" className="text-muted" numberOfLines={2}>
                {p.address}
              </CustomText>
            </View>
            <View className="bg-[#F5F7FF] px-3 py-1.5 rounded-full">
              <CustomText size="xs" className="text-gray-500 font-medium">
                Draft
              </CustomText>
            </View>
          </View>

          <View className="flex-row justify-between items-center mt-3 mb-1">
            <CustomText size="xs" className="text-muted">
              Progress
            </CustomText>
            <CustomText size="xs" className="text-muted">
              {p.progress}%
            </CustomText>
          </View>
          <View className="h-1.5 w-full bg-[#E5EEFF] rounded-full mb-4">
            <View
              className="h-full rounded-full bg-primary"
              style={{ width: `${p.progress}%` }}
            />
          </View>

          <Pressable
            onPress={() =>
              router.navigate(`/post-property/basic-details?draftId=${p.id}`)
            }
            className="w-full h-10 gap-2 bg-[#E5EEFF] rounded-[8px] flex-row items-center justify-center active:bg-blue-100"
          >
            <EditOutlineIcon size={16} color="#0039FF" />
            <CustomText size="sm" className="text-primary font-semibold">
              Continue Editing
            </CustomText>
          </Pressable>
        </View>
      ))}
    </>
  );
};

export default DraftsTab;
