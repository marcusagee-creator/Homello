import React, { useState } from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import BedIcon from "@/assets/icons/home/BedIcon";
import BathIcon from "@/assets/icons/home/BathIcon";
import SqftIcon from "@/assets/icons/home/SqftIcon";
import YearBuiltIcon from "@/assets/icons/listing/YearBuiltIcon";
import { ListingInfoStatCard } from "@/components/screens/listing/components/ListingInfoCard";

export type ListingInfoListing = {
  price: number;
  originalPrice: number;
  address: string;
  neighborhood: string;
  city: string;
  beds: number;
  baths: number;
  sqft: number;
  yearBuilt?: number;
  description?: string;
  propertyType?: string | null;
  standardStatus?: string | null;
};

type Props = {
  listing: ListingInfoListing;
  onViewAllPress?: () => void;
};

export default function ListingInfo({ listing, onViewAllPress }: Props) {
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const showPriceDrop = listing.originalPrice > listing.price;
  const description = listing.description ?? "No description available.";
  const collapsedMaxChars = 140;
  const isLongDescription = description.length > collapsedMaxChars;
  const visibleDescription =
    !isDescriptionExpanded && isLongDescription
      ? `${description.slice(0, collapsedMaxChars).trimEnd()}...`
      : description;

  const status = listing.propertyType || "ForSale";
  const formattedStatus = status.replace(/([A-Z])/g, " $1").trim();
  const statusColor = status === "Sold" ? "text-red-500" : "text-[#008205]";
  const isRental =
    status === "ForRent" ||
    status === "ResidentialLease" ||
    status === "CommercialLease";

  const fullAddress = [
    listing.address,
    listing.neighborhood,
    listing.city,
  ]
    .filter((part) => Boolean(part) && part !== "—")
    .join(", ");

  return (
    <View className=" bg-white  pt-6">
      <View className="px-5 flex-row items-center">
        <CustomText
          className={`${statusColor} font-semibold tracking-tight`}
          size={16}
        >
          {formattedStatus}
        </CustomText>
        <View className="ml-auto flex-row items-center gap-1.5 rounded-full bg-gray-50/80 px-3 py-1.5 shadow-sm">
          <View
            className={`w-2 h-2 rounded-full ${
              listing.standardStatus === "Closed" ? "bg-yellow-500" : "bg-red-500"
            }`}
          />
          <CustomText className="text-black font-semibold tracking-tight" size={14}>
            {listing.standardStatus === 'ActiveUnderContract' ? 'Under Contract' : listing.standardStatus ?? "—"}
          </CustomText>
        </View>
      </View>

      <View className=" px-5">
        <View className=" flex-row items-end gap-3 mt-3">
          <CustomText className="text-black font-bold tracking-tight" size={36}>
            ${listing.price.toLocaleString()}
            {isRental ? (
              <CustomText className="text-black/60 font-medium" size={20}>
                /mo
              </CustomText>
            ) : null}
          </CustomText>
          {showPriceDrop ? (
            <CustomText
              className="text-black/60 line-through tracking-tight mb-1"
              size={16}
            >
              ${listing.originalPrice.toLocaleString()}
            </CustomText>
          ) : null}
        </View>

        <CustomText className="text-black/60 tracking-tight mt-2" size={15}>
          {fullAddress || "No address provided"}
        </CustomText>
      </View>

      <View className="mt-6 px-5 gap-3">
        <View className="flex-row gap-3">
          <ListingInfoStatCard
            icon={<SqftIcon size={18} color="#475569" />}
            text={`${listing.sqft === 0 ? "—" : `${listing.sqft.toLocaleString()} sqft`}`}
          />
          <ListingInfoStatCard
            icon={<YearBuiltIcon size={18} color="#475569" />}
            text={`Built in ${listing.yearBuilt ?? "—"}`}
          />
        </View>
        <View className="flex-row gap-3">
          <ListingInfoStatCard
            icon={<BedIcon size={18} color="#475569" />}
            text={`${listing.beds} Beds`}
          />
          <ListingInfoStatCard
            icon={<BathIcon size={18} color="#475569" />}
            text={`${listing.baths} Baths`}
          />
        </View>
        {onViewAllPress ? (
          <Pressable
            accessibilityRole="button"
            onPress={onViewAllPress}
            className="self-end pt-1"
          >
            <CustomText className="text-primary font-semibold" size={14}>
              View all
            </CustomText>
          </Pressable>
        ) : null}
      </View>

      <View className="pt-8 px-5">
        <CustomText className="text-black font-semibold" size={18}>
          Description
        </CustomText>
        <CustomText
          className="text-black/70 tracking-tight mt-3"
          size={14}
        >
          {visibleDescription}
          {isLongDescription ? (
            <CustomText
              onPress={() => setIsDescriptionExpanded((prev) => !prev)}
              className="text-primary font-semibold tracking-tight"
              size={14}
            >
              {isDescriptionExpanded ? " Read Less" : " Read More"}
            </CustomText>
          ) : null}
        </CustomText>
      </View>
    </View>
  );
}
