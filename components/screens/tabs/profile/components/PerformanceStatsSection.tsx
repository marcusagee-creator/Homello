import React, { useMemo } from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { PropertyListing } from "@/lib/graphql/graphql.schema";

interface PerformanceStatsSectionProps {
  properties?: PropertyListing[];
}

const PerformanceStatsSection: React.FC<PerformanceStatsSectionProps> = ({
  properties = [],
}) => {
  const stats = useMemo(() => {
    const activeProperties = properties.filter((p) => p.isActive);
    const inactiveProperties = properties.filter((p) => !p.isActive);

    // Sales last 12 months (mocking this with inactive properties for now)
    const salesLast12Months = inactiveProperties.length;

    // Total Sales
    const totalSales = inactiveProperties.length;

    // Price Range
    const activePrices = activeProperties
      .map((p) => p.price)
      .filter((price): price is number => typeof price === "number");

    const minPrice = activePrices.length > 0 ? Math.min(...activePrices) : 0;
    const maxPrice = activePrices.length > 0 ? Math.max(...activePrices) : 0;

    const formatPrice = (price: number) => {
      if (price >= 1000000) return `$${(price / 1000000).toFixed(1)}m`;
      if (price >= 1000) return `$${(price / 1000).toFixed(0)}k`;
      return `$${price}`;
    };

    const priceRange =
      activePrices.length > 0
        ? `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`
        : "N/A";

    // Average Price
    const avgPriceValue =
      activePrices.length > 0
        ? activePrices.reduce((a, b) => (a ?? 0) + (b ?? 0), 0) /
          activePrices.length
        : 0;
    const avgPrice =
      activePrices.length > 0 ? formatPrice(avgPriceValue) : "N/A";

    return [
      {
        label: "Sales last 12 months",
        value: salesLast12Months.toString(),
      },
      {
        label: "Total Sales",
        value: totalSales.toString(),
      },
      {
        label: "Price Range",
        value: priceRange,
      },
      {
        label: "Average Price",
        value: avgPrice,
      },
    ];
  }, [properties]);

  return (
    <View className="bg-white rounded-[28px] p-8 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)] border border-black/10">
      <View className="flex-row flex-wrap">
        {stats.map((stat, index) => (
          <View
            key={index}
            className={`w-1/2 items-center mb-8 ${index >= 2 ? "mb-0" : ""}`}
          >
            <CustomText className="text-black font-bold mb-1" size={18}>
              {stat.value}
            </CustomText>
            <CustomText className="text-black  text-center" size={12}>
              {stat.label}
            </CustomText>
          </View>
        ))}
      </View>
    </View>
  );
};

export default PerformanceStatsSection;
