import { Pressable, View } from "react-native";
import { ShieldCheck, Star } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CarbonFinanceIcon from "@/assets/icons/CarbonFinanceIcon";
import { cn } from "@/utils/cn";

export type LenderCardData = {
  id: string;
  name: string;
  region: string;
  approvalLabel: string;
  closingRateLabel: string;
  rating: number;
  reviewsCount: number;
  avgProcessingDays: number;
  badge?: "top-rated";
};

type Props = {
  lender: LenderCardData;
  selected: boolean;
  onSelect: (lenderId: string) => void;
  onViewProfile: (lenderId: string) => void;
};

const LenderCard = ({ lender, selected, onSelect, onViewProfile }: Props) => {
  const filledStars = Math.max(0, Math.min(5, Math.floor(lender.rating)));

  return (
    <View
      className={cn(
        "bg-white rounded-[16px] border p-5 mb-5",
        selected ? "border-[2px] border-primary" : "border-[#D6E4FF]",
      )}
    >
      {lender.badge === "top-rated" ? (
        <View className="absolute right-0 top-0 bg-[#334155] px-4 py-2 rounded-bl-[12px] rounded-tr-[12px] flex-row items-center">
          <ShieldCheck size={16} color="#FFFFFF" />
          <CustomText className="text-white ml-2 font-semibold" size={13}>
            Top Rated
          </CustomText>
        </View>
      ) : null}

      <View className="flex-row items-center gap-3">
        <View className="w-[30px] h-[30px] rounded-[10px] bg-primary/10 items-center justify-center">
          <CarbonFinanceIcon size={18} color="#0039FF" />
        </View>
        <CustomText className="text-primary font-medium tracking-tight" size={14}>
          {lender.name}
        </CustomText>
      </View>

      <CustomText className="text-black font-bold mt-5" size={20}>
        {lender.region}
      </CustomText>

      <View className="flex-row items-center mt-3">
        <CustomText className="text-black/60 tracking-tight" size={14}>
          {lender.approvalLabel}{" "}
        </CustomText>
        <CustomText className=" text-primary font-semibold tracking-tight" size={14}>
          {lender.closingRateLabel}
        </CustomText>
      </View>

      <View className="h-[1px] bg-[#E5E7EB] my-6" />

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={`${lender.id}-star-${i}`}
              size={16}
              color="#F5B800"
              fill={i < filledStars ? "#F5B800" : "transparent"}
            />
          ))}
        </View>

        <CustomText className="text-black/80" size={14}>
          ({lender.reviewsCount})
        </CustomText>
      </View>

      <View className="flex-row items-center justify-between mt-5">
        <CustomText className=" text-black/50" size={14}>
          Avg. Processing day
        </CustomText>
        <CustomText className="text-black font-semibold" size={14}>
          {lender.avgProcessingDays} days
        </CustomText>
      </View>

      <View className="flex-row items-center gap-4 mt-7">
        <Pressable
          onPress={() => onSelect(lender.id)}
          className="flex-1 h-[60px] rounded-[20px] items-center justify-center bg-primary"
        >
          <CustomText className=" font-old text-white" size={16}>
            Select Lender
          </CustomText>
        </Pressable>

        <Pressable
          onPress={() => onViewProfile(lender.id)}
          className="flex-1 h-[60px] rounded-[20px] items-center justify-center bg-[#F3F4F6]"
        >
          <CustomText className=" font-medium tracking-tigh text-black">
            View Profile
          </CustomText>
        </Pressable>
      </View>
    </View>
  );
};

export default LenderCard;
