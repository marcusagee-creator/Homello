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

export const getFitStyles = (score: number | null) => {
  // No score yet (still loading, or nothing we could measure). Stay neutral —
  // never imply a home is a poor fit when we simply have no data for it.
  if (score == null) {
    return {
      colorClass: "text-gray-600",
      bgClass: "bg-gray-50 border-gray-100",
      borderColorClass: "border-gray-300",
      scoreCircleClass: "text-gray-400",
      message: "We couldn't measure the drive times for this home yet.",
      headingColorClass: "text-gray-900",
      subheadingColorClass: "text-gray-600",
    };
  }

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

/**
 * Average city driving speed used to estimate a drive time when Google's
 * Distance Matrix is unavailable and we only have a straight-line distance.
 * 30 mph => 804.672 metres per minute.
 */
const ESTIMATED_METRES_PER_MINUTE = (30 * 1609.344) / 60;

/**
 * Drive time in minutes for a single favorite place, or null when we have
 * neither a real duration nor a distance to estimate one from.
 */
export const getCommuteMinutes = (commute: CommuteInfo | null): number | null => {
  if (commute?.durationValue != null) return commute.durationValue / 60;

  // Distance Matrix failed but the haversine fallback still gave us a distance.
  // A rough drive time is far more honest than treating the place as unknown.
  if (commute?.distanceValue != null) {
    return commute.distanceValue / ESTIMATED_METRES_PER_MINUTE;
  }

  return null;
};

/**
 * Penalty (0-60) for a single commute. Continuous and monotonic: a longer
 * drive can never score better than a shorter one.
 */
const getCommutePenalty = (minutes: number): number => {
  if (minutes <= 15) return 0;
  if (minutes <= 30) return (minutes - 15) * 1.5; //  0.0 -> 22.5
  if (minutes <= 60) return 22.5 + (minutes - 30) * 0.75; // 22.5 -> 45.0
  return Math.min(60, 45 + (minutes - 60) * 0.25); // 45.0 -> 60.0 (capped)
};

/**
 * Lifestyle fit score (0-100) for one home, or null when it cannot be
 * computed — no favorite places, or no place we could measure at all.
 *
 * The penalty is averaged rather than summed so that saving more favorite
 * places does not by itself drag the score down. That keeps scores
 * comparable between homes, which is the whole point of the feature.
 */
export const calculateFitScore = (
  commutes?: FavoritePlaceCommuteItem[] | null,
): number | null => {
  if (!commutes || commutes.length === 0) return null;

  const penalties = commutes
    .map((item) => getCommuteMinutes(item?.commute ?? null))
    .filter((minutes): minutes is number => minutes != null && Number.isFinite(minutes))
    .map(getCommutePenalty);

  if (penalties.length === 0) return null;

  const averagePenalty =
    penalties.reduce((total, penalty) => total + penalty, 0) / penalties.length;

  return Math.max(0, Math.min(100, Math.round(100 - averagePenalty)));
};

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
