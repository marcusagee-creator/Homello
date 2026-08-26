import React from "react";
import { ActivityIndicator, View } from "react-native";
import client from "@/lib/ApolloClient";
import { useQuery } from "@tanstack/react-query";
import { myPropertiesQuery, userPropertiesQuery } from "@/lib/graphql/propertyQueries";
import type { PropertyListing } from "@/lib/graphql/graphql.schema";
import ListingCard from "../components/ListingCard";
import CustomText from "@/components/text/CustomText";

interface SoldRentedTabProps {
  userId?: string;
  properties?: PropertyListing[];
}

const SoldRentedTab: React.FC<SoldRentedTabProps> = ({
  userId,
  properties,
}) => {
  const { data, isLoading } = useQuery({
    queryKey: ["properties", userId ? userId : "my", "soldRented"],
    queryFn: async () => {
      if (properties) {
        return properties.filter((p) => !p.isActive);
      }

      const query = userId ? userPropertiesQuery : myPropertiesQuery;
      const variables = userId ? { userId } : {};

      const res = await client.query<{
        myProperties?: PropertyListing[] | null;
        userProperties?: PropertyListing[] | null;
      }>({
        query,
        variables,
        fetchPolicy: "network-only",
      });

      const rawItems = userId
        ? res.data?.userProperties
        : res.data?.myProperties;
      const items = (rawItems ?? []).filter(
        (p): p is PropertyListing => Boolean(p),
      );
      return items.filter((p) => !p.isActive);
    },
  });

  if (isLoading) {
    return (
      <View className="py-10 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  }

  if (!data || data.length === 0) {
    return (
      <View className="py-10 items-center justify-center">
        <CustomText size="sm" className="text-muted">
          No items in Sold/Rented
        </CustomText>
      </View>
    );
  }

  return (
    <>
      {data.map((p) => {
        const image =
          p.photos?.[0] || "https://via.placeholder.com/200x200.png?text=Listing";
        const address = [
          p.address?.streetAddress ?? "",
          [p.address?.city, p.address?.state].filter(Boolean).join(", "),
          p.address?.zipCode ?? "",
        ]
          .filter(Boolean)
          .join("\n");

        return (
          <ListingCard
            key={p.id || Math.random().toString()}
            price={p.price != null ? `$${p.price.toLocaleString()}` : "$0"}
            beds={p.noOfBedrooms ?? 0}
            baths={p.noOfFullBathRooms ?? 0}
            sqft={(p.livingArea ?? 0).toLocaleString()}
            address={address}
            image={image}
          />
        );
      })}
    </>
  );
};

export default SoldRentedTab;
