import React from "react";
import { View } from "react-native";
import { cn } from "@/utils/cn";

type Props = {
  step: number;
  total: number;
  segments?: number;
};

const PostPropertyProgress = ({ step, total, segments = 4 }: Props) => {
  const safeTotal = Math.max(1, total);
  const normalizedStep = Math.max(0, Math.min(safeTotal, step));
  const progress = normalizedStep / safeTotal;
  const filledSegments = Math.max(
    1,
    Math.min(segments, Math.floor(progress * segments) || (normalizedStep > 0 ? 1 : 0)),
  );

  return (
    <View className="flex-row mt-4 gap-2">
      {Array.from({ length: segments }).map((_, i) => (
        <View
          key={`post-property-progress-${i}`}
          className={cn(
            "flex-1 h-[6px] rounded-full",
            i < filledSegments ? "bg-primary" : "bg-[#E5E7EB]",
          )}
        />
      ))}
    </View>
  );
};

export default PostPropertyProgress;
