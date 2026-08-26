import React, { useMemo, useRef } from "react";
import { Pressable, TextInput, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

type RNTextInputProps = React.ComponentProps<typeof TextInput>;

type Props = Omit<RNTextInputProps, "value" | "onChangeText"> & {
  label: string;
  value: string | null;
  onChangeValue: (v: string | null) => void;
  icon?: React.ReactNode;
  placeholderNumber?: string;
  containerClassName?: string;
  labelClassName?: string;
  inputClassName?: string;
  showIcon?: boolean;
  showDot?: boolean;
  error?: string;
};

const stripNonDigits = (value: string) => value.replace(/[^0-9]/g, "");
const formatThousands = (digits: string) =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const CustomInputWithIcon: React.FC<Props> = ({
  label,
  value,
  onChangeValue,
  icon,
  placeholderNumber = "",
  containerClassName,
  labelClassName,
  inputClassName,
  keyboardType,
  placeholderTextColor,
  autoCorrect,
  autoCapitalize,
  showIcon = true,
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
      <Pressable
        onPress={() => inputRef.current?.focus()}
        className={cn(
          "h-[60px] flex-row items-center rounded-[20px] border border-[#E5E7EB] bg-white px-4",
          containerClassName,
        )}
      >
        {showIcon && (
          <>
            <CustomText
              className={cn("text-black/60 mr-2", labelClassName)}
              size={14}
            >
              {icon}
            </CustomText>
          </>
        )}
        <TextInput
          ref={inputRef}
          value={displayValue}
          onChangeText={(t) => {
            const digits = stripNonDigits(t);
            onChangeValue(digits ? `${formatThousands(digits)}` : null);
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
      {error ? (
        <CustomText className="mt-2 text-red-500" size="md">
          {error}
        </CustomText>
      ) : null}
    </View>
  );
};

export default CustomInputWithIcon;
