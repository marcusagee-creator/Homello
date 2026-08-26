import React, { useState, useRef } from "react";
import { View, Pressable, Platform, Keyboard } from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import CustomInput from "./CustomInput";
import moment from "moment";
import { Calendar as CalendarIcon } from "lucide-react-native";
import CustomText from "../text/CustomText";
import CustomBottomSheet from "../custom/CustomBottomSheet";
import { BottomSheetModal } from "@gorhom/bottom-sheet";

interface CustomDateInputProps {
  label: string;
  placeholder?: string;
  value: string; // YYYY-MM-DD
  onChangeText: (text: string) => void;
  error?: string;
  onBlur?: (e?: any) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  showStar?: boolean
  onDateChange?: (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => void;
  onOpen?: () => void;
  onClose?: () => void;
  hideIcon?: boolean
}

const CustomDateInput: React.FC<CustomDateInputProps> = ({
  label,
  placeholder = "YYYY-MM-DD",
  value,
  onChangeText,
  error,
  onBlur,
  minimumDate,
  maximumDate,
  showStar = false,
  onDateChange,
  onOpen,
  onClose,
  hideIcon,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const dateValue = value ? new Date(value) : new Date();

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    onDateChange?.(event, selectedDate);
    if (Platform.OS === "android") {
      setShowPicker(false);
    }

    if (selectedDate) {
      const formattedDate = moment(selectedDate).format("YYYY-MM-DD");
      onChangeText(formattedDate);
    }
  };



  const handlePress = () => {
    Keyboard.dismiss();
    onOpen?.();
    if (Platform.OS === "ios") {
      bottomSheetRef.current?.present();
    } else {
      setShowPicker(true);
    }
  };

  const closeBottomSheet = () => {
    bottomSheetRef.current?.dismiss();
     onClose?.();
  };

  return (
    <View className=" w-full">
      <Pressable onPress={handlePress}>
        <View pointerEvents="none">
          <CustomInput
            label={label}
            placeholder={placeholder}
            value={value}
            hideIcon={hideIcon}
            showStar={showStar}
            onChangeText={() => {}}
            error={error}
            editable={false}
            rightIcon={<CalendarIcon size={20} color="#6B7280" />}
          />
        </View>
      </Pressable>

      {/* Android Picker */}
      {showPicker && (
        <DateTimePicker
          value={dateValue}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}

      {Platform.OS === "ios" && (
        <CustomBottomSheet
          ref={bottomSheetRef}
          snapPoints={["40%"]}
          onDismiss={() => {
            if (onBlur) onBlur({ persist: () => {} } as any);
          }}
        >
          <View className="px-5 pb-5">
            <View className="flex-row justify-between mb-4 items-center">
              <Pressable onPress={closeBottomSheet}>
                <CustomText className="text-gray-500 text-lg">Cancel</CustomText>
              </Pressable>
              <Pressable onPress={closeBottomSheet}>
                <CustomText className="text-primary font-bold text-lg">
                  Done
                </CustomText>
              </Pressable>
            </View>
            <View className="items-center flex-1 justify-center">
              <DateTimePicker
                value={dateValue}
                mode="date"
                display="spinner"
                onChange={handleDateChange}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                textColor="black"
                themeVariant="light"
                style={{ width: "100%", height: 200 }}
              />
            </View>
          </View>
        </CustomBottomSheet>
      )}
    </View>
  );
};

export default CustomDateInput;
