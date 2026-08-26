import React from "react";
import CustomButton from "@/components/button/CustomButton";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

export type StatusButtonVariant = "primary" | "secondary" | "danger";

const StatusActionButton = ({
  label,
  onPress,
  loading = false,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: StatusButtonVariant;
}) => (
  <CustomButton
    className={cn(
      "mb-0 flex-1 h-[46px] rounded-[14px]",
      variant === "secondary" && "bg-white border border-gray-200",
      variant === "danger" && "bg-red-600"
    )}
    onPress={onPress}
    loading={loading}
    textClassName={cn(
      variant === "secondary" ? "text-black" : "text-white",
      "font-semibold"
    )}
    textSize={13}
  >
    {!loading && (
      <CustomText
        className={cn(
          "font-semibold",
          variant === "secondary" ? "text-black" : "text-white"
        )}
        size={13}
      >
        {label}
      </CustomText>
    )}
  </CustomButton>
);

export default StatusActionButton;
