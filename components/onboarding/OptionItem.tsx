import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  Icon: React.ComponentType<{ color?: string; size?: number }>;
};

const OptionItem = ({ label, selected, onPress, Icon }: Props) => {
  return (
    <Pressable
      className="flex-row items-center justify-between px-4 py-4 rounded-2xl border h-[79px]"
      style={{
        borderColor: selected ? "#C9D5FF" : "#E4E9F2",
        backgroundColor: "#FFFFFF",
      }}
      onPress={onPress}
    >
      <View className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full bg-[#1E1E1E]/10 items-center justify-center">
          <Icon color="#000000" size={22} />
        </View>
        <CustomText size={16} className="tracking-tight">
          {label}
        </CustomText>
      </View>
      <View
        className="items-center justify-center rounded-full"
        style={{
          width: 24,
          height: 24,
          borderWidth: 2,
          borderColor: selected ? "#0047FF" : "#E4E9F2",
          backgroundColor: selected ? "#0047FF" : "transparent",
        }}
      >
        <View
          className="rounded-full"
          style={{
            width: 8,
            height: 8,
            backgroundColor: selected ? "#FFFFFF" : "#D1D5DB",
          }}
        />
      </View>
    </Pressable>
  );
};

export default OptionItem;
