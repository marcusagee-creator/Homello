import React, { ReactNode } from "react";
import {
  InputAccessoryView,
  Platform,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { KeyboardGestureArea } from "react-native-keyboard-controller";
import { cn } from "@/utils/cn";

interface CustomKeyBoardViewProps {
  children: ReactNode;
  backgroundColor?: string;
  inputAccessoryViewID?: string;
  className?: string;
  scrollEnabled?: boolean;
  extraScrollHeight?: number;
  contentPaddingBottom?: number;
  style?: ViewStyle;
  contentClassName?: string;
  /** Indices of direct children that stick while scrolling (ScrollView API). */
  stickyHeaderIndices?: number[];
}

const CustomKeyBoardView: React.FC<CustomKeyBoardViewProps> = ({
  children,
  inputAccessoryViewID = "MyAccessoryID",
  className,
  scrollEnabled = true,
  extraScrollHeight = 95,
  contentPaddingBottom,
  contentClassName,
  stickyHeaderIndices,
}) => {
  const content = stickyHeaderIndices ? (
    children
  ) : (
    <View style={styles.content} className={contentClassName}>
      {children}
    </View>
  );

  return (
    <View style={[{ flex: 1 }]} className={cn("bg-white", className)}>
      {Platform.OS === "ios" && (
        <InputAccessoryView nativeID={inputAccessoryViewID} />
      )}
      {/* The KeyboardGestureArea allows drag-to-dismiss behavior */}
      <KeyboardGestureArea style={styles.flex} interpolator={"ios"}>
        <KeyboardAwareScrollView
          style={styles.container}
          extraScrollHeight={extraScrollHeight}
          enableOnAndroid
          enableAutomaticScroll
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollViewContent,
            contentPaddingBottom != null
              ? { paddingBottom: contentPaddingBottom }
              : null,
          ]}
          scrollEnabled={scrollEnabled}
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={stickyHeaderIndices}
        >
          {content}
        </KeyboardAwareScrollView>
      </KeyboardGestureArea>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: "100%",
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
  },
});

export default CustomKeyBoardView;
