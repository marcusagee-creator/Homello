import React, { useMemo, useRef } from "react";
import { Pressable, TextInput, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";
import { formatThousands, stripNonDigits } from "@/utils/formatters";

type RNTextInputProps = React.ComponentProps<typeof TextInput>;

type Props = Omit<RNTextInputProps, "value" | "onChangeText"> & {
  label: string;
  value: string | null;
  onChangeValue: (v: string | null) => void;
  currencySymbol?: string;
  placeholderNumber?: string;
  containerClassName?: string;
  labelClassName?: string;
  inputClassName?: string;
  showLabel?: boolean;
  showStar?: boolean;
  showDot?: boolean;
  error?: string;
  showHeadingLabel?: boolean;
};

const CustomCurrencyInput: React.FC<Props> = ({
  label,
  value,
  onChangeValue,
  currencySymbol = "$",
  placeholderNumber = "",
  containerClassName,
  labelClassName,
  inputClassName,
  keyboardType,
  placeholderTextColor,
  autoCorrect,
  autoCapitalize,
  showLabel = true,
  showHeadingLabel = false,
  showStar = false,
  showDot = true,
  error,
  ...textInputProps
}) => {
  const inputRef = useRef<TextInput>(null);

  const displayValue = useMemo(() => {
    const digits = stripNonDigits(value ?? "");
    return digits ? formatThousands(digits) : "";
  }, [value]);

  return (
    <View>
      {showHeadingLabel && label && (
        <View className="flex-row items-center mb-2">
          <CustomText
            className={cn(
              "text-black tracking-tight font-semibold",
              labelClassName,
            )}
            size={14}
          >
            {label}
          </CustomText>
          {showStar && (
            <CustomText className="text-red-500 ml-1" size={14}>
              *
            </CustomText>
          )}
        </View>
      )}
      <Pressable
        onPress={() => inputRef.current?.focus()}
        className={cn(
          "h-[60px] flex-row items-center rounded-[20px] border border-[#E5E7EB] bg-white px-4",
          error ? "border-red-600" : "border-[#E5E7EB]",
          containerClassName,
        )}
      >
        {showLabel && (
          <>
            <CustomText
              className={cn("text-black/60", labelClassName)}
              size={14}
            >
              {showHeadingLabel ? null : label} {currencySymbol}
            </CustomText>

            <CustomText
              className={cn("text-black/60", !showDot && "invisible")}
              size={14}
            >
              {" · "}
            </CustomText>
          </>
        )}
        <TextInput
          ref={inputRef}
          value={displayValue}
          onChangeText={(t) => {
            const digits = stripNonDigits(t);
            onChangeValue(
              digits ? `${currencySymbol}${formatThousands(digits)}` : null,
            );
          }}
          placeholder={placeholderNumber}
          placeholderTextColor={placeholderTextColor ?? "#9CA3AF"}
          keyboardType={keyboardType ?? "number-pad"}
          className={cn("flex-1 text-black text-[15px]", inputClassName)}
          autoCorrect={autoCorrect ?? false}
          autoCapitalize={autoCapitalize ?? "none"}
          {...textInputProps}
        />
      </Pressable>
      {error && (
        <CustomText className="mt-2 text-red-500" size={14}>
          {error}
        </CustomText>
      )}
    </View>
  );
};

export default CustomCurrencyInput;
