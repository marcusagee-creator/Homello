import { ReactNode } from "react";
import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  leftIcon?: ReactNode;
};

const PreQualRadioRow = ({ label, selected, onPress, leftIcon }: Props) => {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "w-full rounded-[18px] border px-4 py-4 flex-row items-center",
        selected ? "border-primary" : "border-border",
      )}
    >
      {leftIcon ? <View className="mr-3">{leftIcon}</View> : null}
      <CustomText className="flex-1 text-black" size={15}>
        {label}
      </CustomText>
      <View
        className={cn(
          "w-[22px] h-[22px] rounded-full border items-center justify-center",
          selected ? "border-primary bg-primary" : "border-black/10",
        )}
      >
     
          <View className={cn("w-[10px] h-[10px] rounded-full bg-white", selected ? "" : "bg-black/10")} />
  
      </View>
    </Pressable>
  );
};

export default PreQualRadioRow;
