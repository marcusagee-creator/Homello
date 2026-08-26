import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";
import { Check } from "lucide-react-native";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  containerClassName?: string;
};

const PreQualCheckboxRow = ({
  label,
  selected,
  onPress,
  containerClassName,
}: Props) => {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "w-full h-[68px] rounded-[20px] border px-4 flex-row items-center bg-white",
        selected ? "border-primary" : "border-black/10",
        containerClassName,
      )}
    >
      <View
        className={cn(
          "w-6 h-6 rounded-[5px] border items-center justify-center mr-4",
          selected ? "border-primary bg-primary" : "border-black/20",
        )}
      >
        {selected && <Check size={16} color="white" strokeWidth={5} />}
      </View>
      <CustomText className="flex-1 font-medium text-black/80" size={14}>
        {label}
      </CustomText>
    </Pressable>
  );
};

export default PreQualCheckboxRow;
