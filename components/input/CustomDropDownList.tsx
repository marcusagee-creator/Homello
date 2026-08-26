import { FC, useMemo, useState, ReactNode } from "react";
import { View, Pressable } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { ChevronDown } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

type Option = { label: string; value: string };
type OptionsProp = Array<Option | string>;

interface CustomDropDownListProps {
  label?: string;
  placeholder?: string;
  value?: string | null;
  options: OptionsProp;
  onSelect: (value: string) => void;
  error?: string;
  className?: string;
  disabled?: boolean;
  itemIcon?: ReactNode;
  panelClassName?: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  renderSelectedLabel?: (label: string | undefined) => ReactNode;
}

const normalizeOptions = (options: OptionsProp): Option[] =>
  options.map((o) => (typeof o === "string" ? { label: o, value: o } : o));

const CustomDropDownList: FC<CustomDropDownListProps> = ({
  label,
  placeholder = "select business type",
  value,
  options,
  onSelect,
  error,
  className,
  disabled,
  itemIcon,

  panelClassName,
  isOpen,
  onOpenChange,
  renderSelectedLabel,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = typeof isOpen === "boolean" ? isOpen : internalOpen;
  const setOpen = (v: boolean) =>
    onOpenChange ? onOpenChange(v) : setInternalOpen(v);
  const normalized = useMemo(() => normalizeOptions(options), [options]);
  const selectedLabel = useMemo(() => {
    const found = normalized.find((o) => o.value === value);
    return found?.label;
  }, [normalized, value]);

  return (
    <View
      className={`relative ${className || ""}`}
      style={{ zIndex: open ? 50 : 0 }}
    >
      {label && (
        <CustomText className="text-black font-bold mb-2" size="md">
          {label}
        </CustomText>
      )}
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(!open)}
        className={`w-full h-[60px] rounded-[20px] px-4 bg-white flex-row items-center justify-between ${
          error ? "border border-red-600" : "border border-gray-200"
        } ${disabled ? "opacity-50" : ""}`}
      >
        {renderSelectedLabel ? (
          renderSelectedLabel(selectedLabel)
        ) : (
          <CustomText
            className={selectedLabel ? "text-black" : "text-[#9CA3AF]"}
            size="md"
          >
            {selectedLabel || placeholder}
          </CustomText>
        )}
        <ChevronDown color="black" size={20} />
      </Pressable>

      {open && (
        <>
          <Pressable
            onPress={() => setOpen(false)}
            style={{
              position: "absolute",
              top: -10000,
              bottom: -10000,
              left: -10000,
              right: -10000,
              zIndex: 40,
            }}
          />
          <View
            className={`absolute left-0 right-0 rounded-[20px] bg-white ${
              error ? "border border-red-600" : "border border-[#E4E9F2]"
            } ${panelClassName || ""}`}
            style={{
              top: 64,
              shadowColor: "#000000",
              shadowOpacity: 0.06,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 8,
              zIndex: 50,
            }}
          >
            <ScrollView
              style={{ maxHeight: 180 }}
              nestedScrollEnabled={true}
              disallowInterruption={true}
            >
              {normalized.map((opt, idx) => (
                <Pressable
                  key={opt.value}
                  className={`px-4 py-4 flex-row items-center justify-between ${
                    idx > 0 ? "border-t border-[#E4E9F2]" : ""
                  } ${value === opt.value ? "bg-gray-50" : ""}`}
                  onPress={() => {
                    onSelect(opt.value);
                    setOpen(false);
                  }}
                >
                  <View className="flex-row items-center">
                    {itemIcon ? <View className="mr-2">{itemIcon}</View> : null}
                    <CustomText className="text-black" size="md">
                      {opt.label}
                    </CustomText>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </>
      )}
      {error && (
        <CustomText className="mt-2 text-red-500" size={14}>
          {error}
        </CustomText>
      )}
    </View>
  );
};

export default CustomDropDownList;
