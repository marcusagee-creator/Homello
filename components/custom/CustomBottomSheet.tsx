import { BottomSheetModal, BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import React, { useCallback, useMemo, forwardRef } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import CustomText from '@/components/text/CustomText';

interface CustomBottomSheetProps {
  children: React.ReactNode;
  snapPoints?: (string | number)[];
  title?: string;
  enablePanDownToClose?: boolean;
  onDismiss?: () => void;
  enableContentPanningGesture?: boolean;
  enableHandlePanningGesture?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  className?: string;
}

const CustomBottomSheet = forwardRef<BottomSheetModal, CustomBottomSheetProps>(
  (
    {
      children,
      snapPoints = ['50%'],
      title,
      enablePanDownToClose = true,
      onDismiss,
      enableContentPanningGesture = true,
      enableHandlePanningGesture = true,
      contentContainerStyle,
      className,
    },
    ref
  ) => {
    // Memoize snapPoints to prevent unnecessary re-renders
    const points = useMemo(() => snapPoints, [snapPoints]);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
          pressBehavior={enablePanDownToClose ? 'close' : 'none'}
        />
      ),
      [enablePanDownToClose]
    );

    return (
      <BottomSheetModal
        ref={ref}
        index={0}
        snapPoints={points}
        backdropComponent={renderBackdrop}
        enablePanDownToClose={enablePanDownToClose}
        enableContentPanningGesture={enableContentPanningGesture}
        enableHandlePanningGesture={enableHandlePanningGesture}
        onDismiss={onDismiss}
      >
        <BottomSheetView
          className={`flex-1 px-5 pb-8 z-[80] ${className || ''}`}
          style={contentContainerStyle}
        >
          {title && (
            <CustomText className="font-bold text-gray-800 mb-4 mt-2" size="xl">
              {title}
            </CustomText>
          )}
          {children}
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

CustomBottomSheet.displayName = "CustomBottomSheet";

export default CustomBottomSheet;
