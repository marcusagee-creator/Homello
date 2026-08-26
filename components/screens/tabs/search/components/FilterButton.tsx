import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  GestureResponderEvent,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import { Dimensions, Modal, Pressable, ScrollView, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { ChevronDown, X } from "lucide-react-native";
import { cn } from "@/utils/cn";
import RectangleIcon from "@/assets/icons/home/RectangleIcon";
import useInsets from "@/hooks/useInsets";
import BudgetIcon from "@/assets/icons/home/BudgetIcon";

type DropdownOption = { label: string; value: any; isSub?: boolean };
type DropdownWidth = "wide" | "full" | number;
type SelectMeta = { source: "press" | "snap" };

interface FilterButtonProps {
  label: string;
  className?: string;
  icon?: React.ReactNode;
  isActive?: boolean;
  hasDropdown?: boolean;
  isOpen?: boolean;
  onPress?: (e: GestureResponderEvent) => void;
  onClear?: () => void;
  onLayout?: (e: LayoutChangeEvent) => void;
  onOpenChange?: (open: boolean) => void;
  dropdownOptions?: DropdownOption[];
  dropdownSelectedLabel?: string | null;
  /** When set, dropdown allows multiple selections and stays open on press. */
  multiSelect?: boolean;
  dropdownSelectedValues?: any[];
  onSelectOption?: (value: any, meta?: SelectMeta) => void;
  dropdownWidth?: DropdownWidth;
  headerHeight?: number;
}

type PressableRef = React.ElementRef<typeof Pressable>;

const FilterButton = React.forwardRef<PressableRef, FilterButtonProps>(
  (
    {
      label,
      className,
      icon,
      isActive = false,
      hasDropdown = true,
      isOpen = false,
      onPress,
      onClear,
      onLayout,
      onOpenChange,
      dropdownOptions,
      dropdownSelectedLabel,
      multiSelect = false,
      dropdownSelectedValues,
      onSelectOption,
      dropdownWidth = 150,
      headerHeight = 0,
    },
    ref,
  ) => {
    const [anchorRect, setAnchorRect] = useState<{
      x: number;
      y: number;
      width: number;
      height: number;
    } | null>(null);
    const [canScrollDown, setCanScrollDown] = useState(false);

    const canDropdown = !!dropdownOptions?.length && !!onOpenChange;
    const pressableRef = useRef<PressableRef | null>(null);
    const scrollRef = useRef<ScrollView | null>(null);
    const lastEmittedIndexRef = useRef<number | null>(null);
    const isOpenRef = useRef(isOpen);
    const scrollOffsetYRef = useRef(0);
    const contentHeightRef = useRef(0);
    const { top: safeAreaTop } = useInsets();

    const ITEM_HEIGHT = 56;
    const VISIBLE_ITEMS = 5;
    const VIEWPORT_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
    const verticalPadding = 0;
    const SCROLL_END_THRESHOLD = 4;

    useEffect(() => {
      isOpenRef.current = isOpen;
    }, [isOpen]);

    const measureAnchor = useCallback(() => {
      pressableRef.current?.measureInWindow((x, y, width, height) => {
        if (!isOpenRef.current) return;
        setAnchorRect((prev) => {
          if (
            prev &&
            prev.x === x &&
            prev.y === y &&
            prev.width === width &&
            prev.height === height
          ) {
            return prev;
          }
          return { x, y, width, height };
        });
      });
    }, []);

    const dropdownStyle = useMemo(() => {
      if (!isOpen || !anchorRect || !dropdownOptions?.length) return null;
      const { width: screenW, height: screenH } = Dimensions.get("window");

      const clamp = (n: number, min: number, max: number) =>
        Math.min(max, Math.max(min, n));

      const popoverW =
        dropdownWidth === "full"
          ? Math.max(0, screenW - 40)
          : dropdownWidth === "wide"
            ? Math.min(screenW - 24, 420)
            : typeof dropdownWidth === "number"
              ? dropdownWidth
              : 150;

      const maxHeight = Math.min(VIEWPORT_HEIGHT, screenH - 100);
      const estimatedHeight = Math.min(
        maxHeight,
        dropdownOptions.length * ITEM_HEIGHT,
      );

      const minLeft = 12;
      const maxLeft = screenW - 12 - popoverW;
      const preferredLeft = anchorRect.x + anchorRect.width / 2 - popoverW / 2;

      const left =
        preferredLeft < minLeft
          ? clamp(anchorRect.x, minLeft, maxLeft)
          : preferredLeft > maxLeft
            ? clamp(
                anchorRect.x + anchorRect.width - popoverW,
                minLeft,
                maxLeft,
              )
            : preferredLeft;

      const belowTop = anchorRect.y + Math.max(0, anchorRect.height) + 8;
      const aboveTop = anchorRect.y - 10 - estimatedHeight;
      const top =
        belowTop + estimatedHeight <= screenH - 20
          ? belowTop
          : clamp(aboveTop, 54, screenH - 20 - estimatedHeight);

      return {
        position: "absolute" as const,
        left,
        top: headerHeight + safeAreaTop - 10,
        width: popoverW,
        maxHeight,
      };
    }, [anchorRect, dropdownOptions, dropdownWidth, isOpen, label]);

    const handlePress = (e: GestureResponderEvent) => {
      onPress?.(e);

      if (!canDropdown) return;

      if (isOpen) {
        onOpenChange?.(false);
        setAnchorRect(null);
        return;
      }

      pressableRef.current?.measureInWindow((x, y, width, height) => {
        setAnchorRect({ x, y, width, height });
        onOpenChange?.(true);
      });
    };

    const closeDropdown = () => {
      onOpenChange?.(false);
      setAnchorRect(null);
    };

    const active = isActive;

    useEffect(() => {
      if (!isOpen || !canDropdown) return;
      const raf = requestAnimationFrame(() => {
        measureAnchor();
      });
      return () => cancelAnimationFrame(raf);
    }, [
      canDropdown,
      dropdownSelectedLabel,
      dropdownWidth,
      active,
      isOpen,
      label,
      measureAnchor,
    ]);

    useEffect(() => {
      if (!isOpen || !canDropdown) return;
      const subscription = Dimensions.addEventListener("change", () => {
        requestAnimationFrame(() => {
          measureAnchor();
        });
      });
      return () => {
        subscription.remove();
      };
    }, [canDropdown, isOpen, measureAnchor]);

    const isNarrowDropdown =
      typeof dropdownWidth === "number" && dropdownWidth <= 70;

    const updateCanScrollDown = useCallback(
      (offsetY: number, contentHeight: number, layoutHeight: number) => {
        scrollOffsetYRef.current = offsetY;
        contentHeightRef.current = contentHeight;
        const remaining = contentHeight - layoutHeight - offsetY;
        setCanScrollDown(remaining > SCROLL_END_THRESHOLD);
      },
      [SCROLL_END_THRESHOLD],
    );

    const scrollToSelected = useCallback(() => {
      if (!dropdownOptions?.length) return;
      let idx = -1;
      if (multiSelect && dropdownSelectedValues?.length) {
        idx = dropdownOptions.findIndex((opt) =>
          dropdownSelectedValues.includes(opt.value),
        );
      } else if (dropdownSelectedLabel) {
        idx = dropdownOptions.findIndex(
          (opt) => opt.label === dropdownSelectedLabel,
        );
      }
      if (idx < 0) return;
      lastEmittedIndexRef.current = idx;
      const offsetY = idx * ITEM_HEIGHT;
      scrollRef.current?.scrollTo({ y: offsetY, animated: false });
      updateCanScrollDown(
        offsetY,
        dropdownOptions.length * ITEM_HEIGHT,
        VIEWPORT_HEIGHT,
      );
    }, [
      ITEM_HEIGHT,
      VIEWPORT_HEIGHT,
      dropdownOptions,
      dropdownSelectedLabel,
      dropdownSelectedValues,
      multiSelect,
      updateCanScrollDown,
    ]);

    const handleScroll = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const { contentOffset, contentSize, layoutMeasurement } =
          e.nativeEvent;
        updateCanScrollDown(
          contentOffset.y,
          contentSize.height,
          layoutMeasurement.height,
        );
      },
      [updateCanScrollDown],
    );

    const handleScrollEnd = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!dropdownOptions?.length) return;
        const { contentOffset, contentSize, layoutMeasurement } =
          e.nativeEvent;
        updateCanScrollDown(
          contentOffset.y,
          contentSize.height,
          layoutMeasurement.height,
        );
        const y = contentOffset.y;
        const idx = Math.round(y / ITEM_HEIGHT);
        const clamped = Math.min(dropdownOptions.length - 1, Math.max(0, idx));
        if (lastEmittedIndexRef.current === clamped) return;
        lastEmittedIndexRef.current = clamped;
        const opt = dropdownOptions[clamped];
        if (!opt) return;
        // onSelectOption?.(opt.value, { source: "snap" });
      },
      [ITEM_HEIGHT, dropdownOptions, label, updateCanScrollDown],
    );

    useEffect(() => {
      if (!isOpen) {
        setCanScrollDown(false);
        scrollOffsetYRef.current = 0;
        contentHeightRef.current = 0;
        return;
      }
      if (!dropdownOptions?.length) {
        setCanScrollDown(false);
        return;
      }
      setCanScrollDown(dropdownOptions.length > VISIBLE_ITEMS);
    }, [VISIBLE_ITEMS, dropdownOptions, isOpen]);

    useEffect(() => {
      if (!isOpen) return;
      if (multiSelect) {
        if (!dropdownSelectedValues?.length) return;
      } else if (!dropdownSelectedLabel) {
        return;
      }
      if (!dropdownStyle) return;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToSelected();
        });
      });
    }, [
      dropdownSelectedLabel,
      dropdownSelectedValues,
      dropdownStyle,
      isOpen,
      multiSelect,
      scrollToSelected,
    ]);

    return (
      <View className="relative overflow-visible">
        <Pressable
          ref={(node) => {
            pressableRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          className={cn(
            "flex-row items-center p-4 relative rounded-[16px]",
            active ? "bg-black" : "bg-black/5",
            className,
          )}
          onPress={handlePress}
          onLayout={(e) => {
            onLayout?.(e);
            if (!isOpen || !canDropdown) return;
            requestAnimationFrame(() => {
              measureAnchor();
            });
          }}
        >
          {icon ? (
            <View className="mr-1.5">{icon}</View>
          ) : (
            <View className="mr-1.5 w-[0px] opacity-0">
              <BudgetIcon size={24} />
            </View>
          )}
          <CustomText
            className={cn(
              "font-normal leading-tight",
              active ? "text-white" : "text-black/60",
            )}
            size={14}
          >
            {label}
          </CustomText>

          {active && onClear ? (
            <Pressable
              onPress={() => {
                onClear();
                if (canDropdown) closeDropdown();
              }}
              hitSlop={10}
              className="ml-2"
            >
              <X size={16} color="#FFFFFF" />
            </Pressable>
          ) : hasDropdown ? (
            <View
              style={{
                marginLeft: 4,
                transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
              }}
            >
              <ChevronDown size={16} color={"#606060"} />
            </View>
          ) : null}
        </Pressable>

        {canDropdown && isOpen && dropdownStyle ? (
          <Modal
            transparent
            visible
            onRequestClose={closeDropdown}
            animationType="fade"
          >
            <Pressable style={{ flex: 1 }} onPress={closeDropdown}>
              <Pressable
                onPress={() => {}}
                style={dropdownStyle}
                className="bg-white rounded-[20px] border border-[#E4E9F2]"
              >
                <View
                  style={{
                    shadowColor: "#000000",
                    shadowOpacity: 0.06,
                    shadowRadius: 12,
                    shadowOffset: { width: 0, height: 4 },
                    elevation: 8,
                  }}
                >
                  <View className="rounded-[20px] overflow-hidden relative">
                    <ScrollView
                      ref={(node) => {
                        scrollRef.current = node;
                      }}
                      showsVerticalScrollIndicator={false}
                      style={{ maxHeight: VIEWPORT_HEIGHT }}
                      contentContainerStyle={{
                        paddingVertical: verticalPadding,
                      }}
                      decelerationRate="fast"
                      onScroll={handleScroll}
                      scrollEventThrottle={16}
                      onContentSizeChange={(_, h) => {
                        updateCanScrollDown(
                          scrollOffsetYRef.current,
                          h,
                          VIEWPORT_HEIGHT,
                        );
                      }}
                      onMomentumScrollEnd={handleScrollEnd}
                      onScrollEndDrag={handleScrollEnd}
                    >
                      {dropdownOptions!.map((opt, idx) => {
                        const selected = multiSelect
                          ? opt.value == null
                            ? !(dropdownSelectedValues?.length)
                            : (dropdownSelectedValues?.includes(opt.value) ??
                              false)
                          : dropdownSelectedLabel === opt.label;
                        return (
                          <Pressable
                            key={`${opt.label}-${idx}`}
                            onPress={() => {
                              onSelectOption?.(opt.value, { source: "press" });
                              if (!multiSelect) closeDropdown();
                            }}
                            style={{ height: ITEM_HEIGHT }}
                            className={cn(
                              isNarrowDropdown
                                ? "px-0 py-4 items-center justify-center"
                                : "px-5 py-4 flex-row items-center justify-between",
                              opt.isSub ? "pl-8" : "",
                            )}
                          >
                            <CustomText
                              className={cn(
                                selected
                                  ? "text-black font-semibold"
                                  : "text-black/60",
                                isNarrowDropdown ? "w-full text-center" : "",
                                opt.isSub ? "text-sm" : "",
                              )}
                              size={opt.isSub ? 13 : 14}
                            >
                              {opt.label}
                            </CustomText>
                            {selected && (
                              <View className="absolute right-2 h-full justify-center">
                                <RectangleIcon color="#0039FF" />
                              </View>
                            )}
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                    {canScrollDown ? (
                      <View
                        pointerEvents="none"
                        className="absolute bottom-0 left-0 right-0 items-center justify-end"
                        style={{
                          height: 28,
                          paddingBottom: 4,
                          backgroundColor: "rgba(255,255,255,0.85)",
                        }}
                      >
                        <ChevronDown size={14} color="#606060" />
                      </View>
                    ) : null}
                  </View>
                </View>
              </Pressable>
            </Pressable>
          </Modal>
        ) : null}
      </View>
    );
  },
);

FilterButton.displayName = "FilterButton";

export default FilterButton;
