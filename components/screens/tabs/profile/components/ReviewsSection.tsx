import React from "react";
import { View, ScrollView, Pressable } from "react-native";
import { Star } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

interface ReviewCardProps {
  rating: number;
  date: string;
  author: string;
  comment: string;
}

const ReviewCard: React.FC<ReviewCardProps> = ({
  rating,
  date,
  author,
  comment,
}) => {
  return (
    <View className="bg-white rounded-[21px] p-5 border border-black/15 shadow-[0px_5px_7px_rgba(0,0,0,0.1)] mr-4 w-[280px]">
      <View className="flex-row items-center mb-2">
        <View className="flex-row items-center mr-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={16}
              fill={i < Math.floor(rating) ? "#0039FF" : "none"}
              color="#0039FF"
              className="mr-0.5"
            />
          ))}
        </View>
        <CustomText size="sm" className="text-[#0D121B] ">
          {rating.toFixed(1)}
        </CustomText>
      </View>

      <View className="flex-row items-center mb-3">
        <CustomText size="xs" className="text-[##828282]">
          {date} .
        </CustomText>
        <CustomText size="xs" className="text-[#0D121B] ml-1">
          {author}
        </CustomText>
      </View>

      <CustomText
        size="sm"
        className="text-[##828282] leading-5 mb-3"
        numberOfLines={3}
      >
        {comment}
      </CustomText>

      <Pressable className="active:opacity-70">
        <CustomText size="sm" className="text-primary font-semibold">
          See more
        </CustomText>
      </Pressable>
    </View>
  );
};

const ReviewsSection = () => {
  const reviews: ReviewCardProps[] = [];

  if (reviews.length === 0) return null;

  return (
    <View className="mt-5">
      <View className="flex-row items-center mb-4 px-5">
        <Star size={20} color="#111827" />
        <CustomText className="ml-2 text-[#0D121B] font-bold" size="lg">
          Ratings and Reviews ({reviews.length})
        </CustomText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 20, paddingLeft: 20 }}
        contentContainerClassName=" py-2"
      >
        {reviews.map((review, index) => (
          <ReviewCard key={index} {...review} />
        ))}
      </ScrollView>
    </View>
  );
};

export default ReviewsSection;
