import React, { useState, useMemo } from "react";
import { View, Dimensions } from "react-native";
import CustomText from "@/components/text/CustomText";
import { BarChart } from "react-native-gifted-charts";
import CustomDropDownList from "@/components/input/CustomDropDownList";
import MultiSlider from "@ptomasroos/react-native-multi-slider";
import ChevronLeftRight from "@/assets/icons/ChevronLeftRight";

interface PriceRangeFilterProps {
  minPrice: number;
  maxPrice: number;
  onMinPriceChange: (price: number) => void;
  onMaxPriceChange: (price: number) => void;
}

const PriceRangeFilter: React.FC<PriceRangeFilterProps> = ({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
}) => {
  // Dummy data for the histogram to match the UI design visually
  const histogramData = useMemo(
    () => [
      30, 60, 30, 45, 55, 65, 50, 30, 50, 60, 90, 70, 80, 45, 25, 80, 65, 35,
      20, 30, 20, 40,
    ],
    [],
  );

  // We map the array indices to price values for the slider
  // In a real app, this should be the actual price distribution
  const MAX_INDEX = histogramData.length - 1;
  const NO_MIN_VALUE = 0;
  const NO_MAX_VALUE = 1000000;

  // priceSteps should have same length as histogramData (22)
  const priceSteps = useMemo(() => {
    return [
      0, 50000, 100000, 150000, 200000, 250000, 300000, 350000, 400000, 450000,
      500000, 550000, 600000, 650000, 700000, 750000, 800000, 850000, 900000,
      950000, 1000000, 2000000,
    ];
  }, []);

  const [sliderValues, setSliderValues] = useState([4, 15]); // Initial range selection indices

  // Initialize slider values from props
  React.useEffect(() => {
    const minIdx = priceSteps.findIndex((p) => p >= minPrice);
    const maxIdx = priceSteps.findIndex((p) => p >= maxPrice);

    setSliderValues([
      minIdx === -1 ? 0 : minIdx,
      maxIdx === -1 ? MAX_INDEX : maxIdx,
    ]);
  }, [minPrice, maxPrice, priceSteps, MAX_INDEX]);

  const [openDropdown, setOpenDropdown] = useState<"min" | "max" | null>(null);

  const screenWidth = Dimensions.get("window").width;
  const padding = 32; // px-4 is 16px on each side
  const availableWidth = screenWidth - padding;

  // Calculate dynamic bar width to fit exactly in the screen
  const totalBars = histogramData.length;
  const barSpacing = 2;
  const barWidth = Math.max(
    (availableWidth - totalBars * barSpacing) / totalBars,
    2,
  );

  const barData = useMemo(() => {
    return histogramData.map((value, index) => {
      // Check if current bar is within the selected range
      const isSelected = index >= sliderValues[0] && index <= sliderValues[1];
      return {
        value,
        frontColor: isSelected ? "#2563EB" : "#E5E7EB", // Blue if selected, Gray if not
      };
    });
  }, [sliderValues, histogramData]);

  const minOptions = useMemo(
    () => [
      { label: "No min", value: "no_min" },
      { label: "100,000", value: "100000" },
      { label: "200,000", value: "200000" },
      { label: "300,000", value: "300000" },
      { label: "400,000", value: "400000" },
      { label: "500,000", value: "500000" },
      { label: "750,000", value: "750000" },
      { label: "900,000", value: "900000" },
    ],
    [],
  );

  const maxOptions = useMemo(
    () => [
      { label: "No Max", value: "no_max" },
      { label: "200,000", value: "200000" },
      { label: "300,000", value: "300000" },
      { label: "400,000", value: "400000" },
      { label: "500,000", value: "500000" },
      { label: "750,000", value: "750000" },
      { label: "900,000", value: "900000" },
    ],
    [],
  );

  const minValue = minPrice <= NO_MIN_VALUE ? "no_min" : String(minPrice);
  const maxValue = maxPrice >= NO_MAX_VALUE ? "no_max" : String(maxPrice);

  const renderMinSelectedLabel = (label?: string) => (
    <View className="flex-row items-center">
      <CustomText className="text-[#9CA3AF]" size="md">
        Min
      </CustomText>
      <CustomText className="text-[#9CA3AF]" size="md">
        {" "}
        ·{" "}
      </CustomText>
      <CustomText className="text-black" size="md">
        {label ?? "No min"}
      </CustomText>
    </View>
  );

  const renderMaxSelectedLabel = (label?: string) => (
    <View className="flex-row items-center">
      <CustomText className="text-[#9CA3AF]" size="md">
        Max
      </CustomText>
      <CustomText className="text-[#9CA3AF]" size="md">
        {" "}
        ·{" "}
      </CustomText>
      <CustomText className="text-black" size="md">
        {label ?? "No Max"}
      </CustomText>
    </View>
  );

  const handleValuesChange = (values: number[]) => {
    setSliderValues(values);
    const newMin = priceSteps[values[0]];
    const newMax = priceSteps[values[1]];

    if (newMin !== minPrice) onMinPriceChange(newMin);
    if (newMax !== maxPrice) onMaxPriceChange(newMax);
  };

  // Custom marker for the slider handles
  const CustomMarker = () => (
    <View className="bg-white border border-primary rounded-full w-7 h-7 items-center justify-center flex-row shadow-sm">
      <ChevronLeftRight />
    </View>
  );

  return (
    <View className="px-4 py-2">
      <CustomText className="text-lg font-semibold mb-4">
        Price range
      </CustomText>

      {/* Histogram Area */}
      <View className="mb-8">
        <View className="justify-end h-[100px]">
          <BarChart
            data={barData}
            barWidth={barWidth}
            spacing={barSpacing}
            barBorderTopLeftRadius={4}
            barBorderTopRightRadius={4}
            hideRules
            hideYAxisText
            hideAxesAndRules
            height={80}
            initialSpacing={0}
            endSpacing={0}
            disableScroll
            isAnimated
          />
          <View className="absolute bottom-[2.5px] left-0 right-0 items-center">
            <MultiSlider
              values={sliderValues}
              min={0}
              max={MAX_INDEX}
              step={1}
              sliderLength={availableWidth}
              onValuesChange={handleValuesChange}
              selectedStyle={{
                backgroundColor: "transparent",
                height: 1,
              }}
              unselectedStyle={{
                backgroundColor: "transparent",
              }}
              containerStyle={{
                height: 40,
              }}
              trackStyle={{
                height: 4,
                borderRadius: 2,
              }}
              isMarkersSeparated={true}
              customMarkerLeft={() => <CustomMarker />}
              customMarkerRight={() => <CustomMarker />}
              snapped
            />
          </View>
          <View className="flex-row w-full bottom-1 absolute justify-between mt-6">
            {Array.from({ length: totalBars * 2 }).map((_, index) => (
              <View key={index} className="w-[1px] h-3 bg-black/20" />
            ))}
          </View>
        </View>
      </View>

      {/* Price Input Fields */}
      <View className="flex-row justify-between">
        <View className="flex-1 mr-2">
          <CustomDropDownList
            options={minOptions}
            value={minValue}
            onSelect={(value) => {
              if (value === "no_min") onMinPriceChange(NO_MIN_VALUE);
              else onMinPriceChange(Number(value));
              setOpenDropdown(null);
            }}
            placeholder="No min"
            renderSelectedLabel={renderMinSelectedLabel}
            isOpen={openDropdown === "min"}
            onOpenChange={(open) => setOpenDropdown(open ? "min" : null)}
          />
        </View>
        <View className="flex-1 ml-2">
          <CustomDropDownList
            options={maxOptions}
            value={maxValue}
            onSelect={(value) => {
              if (value === "no_max") onMaxPriceChange(NO_MAX_VALUE);
              else onMaxPriceChange(Number(value));
              setOpenDropdown(null);
            }}
            placeholder="No Max"
            renderSelectedLabel={renderMaxSelectedLabel}
            isOpen={openDropdown === "max"}
            onOpenChange={(open) => setOpenDropdown(open ? "max" : null)}
          />
        </View>
      </View>
    </View>
  );
};

export default PriceRangeFilter;
