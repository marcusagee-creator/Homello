import React from "react";
import { Briefcase, Dumbbell, Coffee, GraduationCap, ShoppingCart, MapPin } from "lucide-react-native";
import { router } from "expo-router";
import { FavoritePlace } from "@/lib/graphql/graphql.schema";
import { CommuteInfo } from "@/utils/func/google-map";

export const CategoryIcon = ({ category, name, size = 16, color = "white" }: { category?: string; name?: string; size?: number; color?: string }) => {
  const cat = category?.toLowerCase() || "";
  const placeName = name?.toLowerCase() || "";
  const searchText = `${cat} ${placeName}`;
  if (searchText.includes("work") || searchText.includes("office")) return <Briefcase size={size} color={color} />;
  if (searchText.includes("gym") || searchText.includes("fitness")) return <Dumbbell size={size} color={color} />;
  if (searchText.includes("coffee") || searchText.includes("cafe")) return <Coffee size={size} color={color} />;
  if (searchText.includes("school") || searchText.includes("education")) return <GraduationCap size={size} color={color} />;
  if (searchText.includes("grocery") || searchText.includes("shop") || searchText.includes("market")) return <ShoppingCart size={size} color={color} />;
  return <MapPin size={size} color={color} />;
};

export const getCategoryBg = (category?: string, name?: string) => {
  const cat = category?.toLowerCase() || "";
  const placeName = name?.toLowerCase() || "";
  const searchText = `${cat} ${placeName}`;
  if (searchText.includes("work") || searchText.includes("office")) return "bg-blue-500";
  if (searchText.includes("gym") || searchText.includes("fitness")) return "bg-emerald-500";
  if (searchText.includes("coffee") || searchText.includes("cafe")) return "bg-violet-500";
  if (searchText.includes("school") || searchText.includes("education")) return "bg-amber-500";
  if (searchText.includes("grocery") || searchText.includes("shop") || searchText.includes("market")) return "bg-red-500";
  return "bg-primary";
};

export const getCategoryColor = (category?: string, name?: string) => {
  const cat = category?.toLowerCase() || "";
  const placeName = name?.toLowerCase() || "";
  const searchText = `${cat} ${placeName}`;
  if (searchText.includes("work") || searchText.includes("office")) return "#3B82F6";
  if (searchText.includes("gym") || searchText.includes("fitness")) return "#10B981";
  if (searchText.includes("coffee") || searchText.includes("cafe")) return "#8B5CF6";
  if (searchText.includes("school") || searchText.includes("education")) return "#F59E0B";
  if (searchText.includes("grocery") || searchText.includes("shop") || searchText.includes("market")) return "#EF4444";
  return "#1F4FFF";
};

export const getFitStyles = (score: number) => {
  const isGoodFit = score >= 70;
  const isModerateFit = score >= 40 && score < 70;

  return {
    colorClass: isGoodFit ? "text-emerald-600" : isModerateFit ? "text-amber-600" : "text-red-600",
    bgClass: isGoodFit ? "bg-emerald-50 border-emerald-100" : isModerateFit ? "bg-amber-50 border-amber-100" : "bg-red-50 border-red-100",
    borderColorClass: isGoodFit ? "border-emerald-500/20" : isModerateFit ? "border-amber-500/20" : "border-red-500/20",
    scoreCircleClass: isGoodFit ? "text-emerald-600" : isModerateFit ? "text-amber-600" : "text-red-600",
    message: isGoodFit 
      ? "This home is a great match for your lifestyle!" 
      : isModerateFit 
      ? "This home is a decent match for your lifestyle." 
      : "This home might be too far from your daily activities.",
    headingColorClass: isGoodFit ? "text-emerald-900" : isModerateFit ? "text-amber-900" : "text-red-900",
    subheadingColorClass: isGoodFit ? "text-emerald-700" : isModerateFit ? "text-amber-700" : "text-red-700",
  };
};

export interface FavoritePlaceCommuteItem {
  id?: string | null;
  name?: string | null;
  category?: string | null;
  commute: CommuteInfo | null;
}

const normalizePlaceValue = (value?: string | null) =>
  value?.trim().toLowerCase() ?? "";

export const findCommuteForPlace = (
  place: FavoritePlace,
  commutes?: FavoritePlaceCommuteItem[],
) => {
  const placeId = normalizePlaceValue(place.id);
  const placeName = normalizePlaceValue(place.name);

  if (placeId) {
    const idMatch = commutes?.find(
      (item) => normalizePlaceValue(item?.id) === placeId,
    );
    if (idMatch) return idMatch;
  }

  if (placeName) {
    return commutes?.find(
      (item) => normalizePlaceValue(item?.name) === placeName,
    );
  }

  return undefined;
};

export const getCommuteDisplay = (commute: CommuteInfo | null) => {
  if (commute?.duration && commute?.distance) {
    return {
      primary: commute.duration,
      secondary: commute.distance,
      isUnavailable: false,
    };
  }

  if (commute?.distance) {
    return {
      primary: commute.distance,
      secondary: "Drive time unavailable",
      isUnavailable: false,
    };
  }

  return {
    primary: "Distance unavailable",
    secondary: null,
    isUnavailable: true,
  };
};

export const navigateToProfile = (onComplete?: () => void) => {
  if (onComplete) onComplete();
  router.navigate({
    pathname: "/(tabs)/profile",
    params: { scrollTo: "lifestyle" }
  });
};
