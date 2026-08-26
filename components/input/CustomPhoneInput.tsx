import { useMemo, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

type RNTextInputProps = React.ComponentProps<typeof TextInput>;

export type CountryCodeOption = { label: string; code: string };

type Props = Omit<RNTextInputProps, "value" | "onChangeText"> & {
  value: string | null;
  onChangeValue: (v: string | null) => void;
  countryCode: string;
  onChangeCountryCode: (v: string) => void;
  countries?: CountryCodeOption[];
  containerClassName?: string;
  dropdownClassName?: string;
  dividerClassName?: string;
};

const DEFAULT_COUNTRIES: CountryCodeOption[] = [
  { label: "United States", code: "+1" },
  { label: "India", code: "+91" },
  { label: "United Kingdom", code: "+44" },
  { label: "Nigeria", code: "+234" },
];

const stripNonDigits = (value: string) => value.replace(/[^0-9]/g, "");

const formatPhoneDigits = (digits: string) => {
  const d = stripNonDigits(digits).slice(0, 10);
  const a = d.slice(0, 3);
  const b = d.slice(3, 7);
  const c = d.slice(7, 10);
  if (!d) return "";
  if (d.length <= 3) return `(${a}`;
  if (d.length <= 7) return `(${a}) - ${b}`;
  return `(${a}) - ${b}-${c}`;
};

const CustomPhoneInput = ({
  value,
  onChangeValue,
  countryCode,
  onChangeCountryCode,
  countries = DEFAULT_COUNTRIES,
  containerClassName,
  dropdownClassName,
  dividerClassName,
  placeholder,
  placeholderTextColor,
  keyboardType,
  autoCorrect,
  autoCapitalize,
  className,
  ...textInputProps
}: Props) => {
  const [open, setOpen] = useState(false);

  const displayPhone = useMemo(
    () => formatPhoneDigits(value ?? ""),
    [value],
  );

  return (
    <View className={cn("w-full", className)}>
      <View
        className={cn(
          "h-[60px] flex-row items-center rounded-[20px] border border-[#E5E7EB] bg-white px-4",
          containerClassName,
        )}
      >
        <Pressable
          onPress={() => setOpen((v) => !v)}
          className="flex-row items-center"
          hitSlop={10}
        >
          <CustomText className="text-black" size={15}>
            {countryCode}
          </CustomText>
          <View className="ml-1">
            <ChevronDown size={18} color="#111827" />
          </View>
        </Pressable>

        <View className={cn("mx-4 h-[26px] w-px bg-[#E5E7EB]", dividerClassName)} />

        <TextInput
          value={displayPhone}
          onChangeText={(t) => {
            const digits = stripNonDigits(t);
            onChangeValue(digits ? digits : null);
          }}
          placeholder={placeholder ?? "(000) - 0000"}
          placeholderTextColor={placeholderTextColor ?? "#9CA3AF"}
          keyboardType={keyboardType ?? "phone-pad"}
          className="flex-1 text-black text-[15px]"
          autoCorrect={autoCorrect ?? false}
          autoCapitalize={autoCapitalize ?? "none"}
          {...textInputProps}
        />
      </View>

      {open ? (
        <View
          className={cn(
            "mt-3 rounded-[18px] border border-[#E5E7EB] bg-white overflow-hidden",
            dropdownClassName,
          )}
        >
          {countries.map((c, idx) => (
            <Pressable
              key={c.code}
              onPress={() => {
                onChangeCountryCode(c.code);
                setOpen(false);
              }}
              className={cn(
                "px-4 py-4 flex-row items-center justify-between",
                idx !== countries.length - 1 && "border-b border-[#E5E7EB]",
              )}
            >
              <CustomText className="text-black" size={15}>
                {c.label}
              </CustomText>
              <CustomText className="text-black/60" size={15}>
                {c.code}
              </CustomText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
};

export default CustomPhoneInput;
