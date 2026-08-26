import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

type Props = {
  selected: boolean;
  onPress: () => void;
  label: string;
  image?: any;
};

const PropertyTypeCard = ({ selected, onPress, label, image }: Props) => {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        `w-[48%] rounded-[30px] border shadow-[0px_4px_12px_rgba(0,0,0,0.06)] bg-white`,
        selected ? "border-primary" : "border-transparent",
      )}
    >
      {image ? (
        <>
          <View className="p-3">
            <Image
              source={image}
              style={{ width: "100%", height: 130, borderRadius: 20 }}
              contentFit="cover"
            />
          </View>
        </>
      ) : (
        <View className="p-3 flex-1 justify-center">
          <View className=" justify-end  border border-[#000000]/10 flex-1 rounded-[30px]">
            <CustomText
              size={16}
              className="tracking-tight px-5 font-semibold text-[#5E5E5E]"
            >
              Others
            </CustomText>
            <View className="mt-1 rounded-[30px] border border-[#000000]/10 h-[60px] px-5 justify-center">
              <CustomText size={12} className="tracking-tight text-[#6B7280]">
                Please specify
              </CustomText>
            </View>
          </View>
        </View>
      )}
      <View className={cn("px-4 pb-4", label === "Others"?" opacity-0" :"")}>
        <CustomText size={14} className="tracking-tight text-[#111827]">
          {label}
        </CustomText>
      </View>
    </Pressable>
  );
};

export default PropertyTypeCard;
