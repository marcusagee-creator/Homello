import React, { useMemo } from "react";
import { View, DimensionValue } from "react-native";
import { cn } from "@/utils/cn";
import useScreenSize from "@/hooks/useScreenSize";
import CustomText from "@/components/text/CustomText";
import MapPinIcon from "@/assets/icons/MapPinIcon";
import SearchIcon from "@/assets/icons/SearchIcon";
import { SearchFilters } from "@/components/screens/tabs/search/SearchScreen";
import CustomButton from "@/components/button/CustomButton";

interface NoListingCardProps {
  width?: DimensionValue;
  height?: DimensionValue;
  title?: string;
  description?: string;
  className?: string;
  filters: SearchFilters;
  onLocationPress?: () => void;
  onResetFilters?: () => void;
}

const NoListingCard: React.FC<NoListingCardProps> = ({
  className,
  width,
  height,
  filters,
  title,
  description,
  onLocationPress,
  onResetFilters,
}) => {
  const { wp, hp } = useScreenSize();

  const hasFilters = useMemo(() => {
    if (!filters) return false;
    return (
      filters.budget != null ||
      filters.beds != null ||
      filters.baths != null ||
      filters.propertySubType.length > 0 ||
      !!filters.status ||
      filters.city != null ||
      filters.state != null ||
      filters.keywords.length > 0 ||
      filters.viewType != null ||
      filters.lotSizeMin != null ||
      filters.lotSizeMax != null ||
      filters.livingAreaMin != null ||
      filters.livingAreaMax != null ||
      filters.storiesMin != null ||
      filters.storiesMax != null ||
      filters.bedsMin != null ||
      filters.bedsMax != null ||
      filters.parkingMin != null ||
      filters.parkingMax != null ||
      filters.bathsMin != null ||
      filters.bathsMax != null ||
      filters.homeAgeMin != null ||
      filters.homeAgeMax != null ||
      filters.daysOnHomelloMin != null ||
      filters.daysOnHomelloMax != null
    );
  }, [filters]);

  return (
    <View
      className={cn(
        "bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 items-center justify-center p-6",
        className,
      )}
      style={{
        width: width || wp(90),
        height: height || hp(42),
        marginBottom: hp(1.5),
      }}
    >
      {hasFilters ? (
        <SearchIcon size={100} width={127} height={108} color="#0047FF" />
      ) : (
        <MapPinIcon size={100} width={127} height={108} color="#0047FF" />
      )}

      <CustomText
        className="text-gray-900 font-bold text-center mt-4"
        size={18}
      >
        {title
          ? title
          : hasFilters
            ? "No matching properties"
            : "No properties found"}
      </CustomText>
      <CustomText className="text-gray-600 text-center mt-2" size="sm">
        {description
          ? description
          : hasFilters
            ? "We couldn't find any properties matching your current filters. Try adjusting them to see more results."
            : "There are no properties available. Try changing your location."}
      </CustomText>
      {hasFilters ? (
        onResetFilters && (
          <CustomButton
            label="Reset Filters"
            onPress={onResetFilters}
            className="mt-6 w-full bg-white border border-[#0047FF] mb-0"
            textClassName="text-[#0047FF]"
          />
        )
      ) : (
        onLocationPress && (
          <CustomButton
            label="Change Location"
            onPress={onLocationPress}
            className="mt-6 w-full mb-0"
          />
        )
      )}
    </View>
  );
};

export default NoListingCard;
