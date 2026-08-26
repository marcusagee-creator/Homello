import React, { useRef } from "react";
import { View, Pressable, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CustomText from "@/components/text/CustomText";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  selectedTags: string[];
  onRemoveTag: (tag: string) => void;
  onSubmitTag: (text: string) => void;
  placeholder?: string;
};

const KeywordTagInput: React.FC<Props> = ({
  value,
  onChangeText,
  selectedTags,
  onRemoveTag,
  onSubmitTag,
  placeholder = "Enter keywords or select from below",
}) => {
  const inputRef = useRef<TextInput>(null);

  return (
    <Pressable
      className="border border-gray-200 rounded-[16px] min-h-[50px] px-4 py-3 bg-white"
      onPress={() => inputRef.current?.focus()}
    >
      <View className="flex-row flex-wrap items-center gap-2">
        {selectedTags.map((tag) => (
          <View
            key={tag}
            className="flex-row items-center bg-black/5 rounded-[8px] px-3 py-2"
          >
            <CustomText className="text-black" size={14}>
              {tag}
            </CustomText>
            <Pressable
              onPress={() => onRemoveTag(tag)}
              className="ml-2"
              hitSlop={10}
            >
              <Ionicons name="close" size={16} color="#111827" />
            </Pressable>
          </View>
        ))}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={selectedTags.length === 0 ? placeholder : undefined}
          placeholderTextColor="#9CA3AF"
          returnKeyType="done"
          onSubmitEditing={() => onSubmitTag(value)}
          className="text-black py-1"
          style={{ flexGrow: 1, minWidth: 140 }}
        />
      </View>
    </Pressable>
  );
};

export default KeywordTagInput;
