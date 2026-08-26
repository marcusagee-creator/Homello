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

type DropdownOption = { label: string; value: any };
type DropdownWidth = "wide" | "full" | number;
type SelectMeta = { source: "press" | "snap" };

interface FilterButtonProps {
  label: string;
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
  onSelectOption?: (value: any, meta?: SelectMeta) => void;
  dropdownWidth?: DropdownWidth;
  headerHeight?: number;
}

type PressableRef = React.ElementRef<typeof Pressable>;

const FilterButton = React.forwardRef<PressableRef, FilterButtonProps>(
  (
    {
      label,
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

    const canDropdown = !!dropdownOptions?.length && !!onOpenChange;
    const pressableRef = useRef<PressableRef | null>(null);
    const scrollRef = useRef<ScrollView | null>(null);
    const lastEmittedIndexRef = useRef<number | null>(null);
    const isOpenRef = useRef(isOpen);
    const { top: safeAreaTop } = useInsets();

    const ITEM_HEIGHT = 56;
    const VIEWPORT_HEIGHT = 180;
    const verticalPadding = Math.max(0, (VIEWPORT_HEIGHT - ITEM_HEIGHT) / 2);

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

      const maxHeight = Math.min(520, screenH - 100);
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
      isActive,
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

    const scrollToSelected = useCallback(() => {
      if (!dropdownSelectedLabel || !dropdownOptions?.length) return;
      const idx = dropdownOptions.findIndex(
        (opt) => opt.label === dropdownSelectedLabel,
      );
      if (idx < 0) return;
      lastEmittedIndexRef.current = idx;
      scrollRef.current?.scrollTo({ y: idx * ITEM_HEIGHT, animated: false });
    }, [ITEM_HEIGHT, dropdownOptions, dropdownSelectedLabel, label]);

    const handleScrollEnd = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!dropdownOptions?.length) return;
        const y = e.nativeEvent.contentOffset.y;
        const idx = Math.round(y / ITEM_HEIGHT);
        const clamped = Math.min(dropdownOptions.length - 1, Math.max(0, idx));
        if (lastEmittedIndexRef.current === clamped) return;
        lastEmittedIndexRef.current = clamped;
        const opt = dropdownOptions[clamped];
        if (!opt) return;
        onSelectOption?.(opt.value, { source: "snap" });
      },
      [ITEM_HEIGHT, dropdownOptions, onSelectOption, label],
    );

    useEffect(() => {
      if (!isOpen) return;
      if (!dropdownSelectedLabel) return;
      if (!dropdownStyle) return;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToSelected();
        });
      });
    }, [dropdownSelectedLabel, dropdownStyle, isOpen, scrollToSelected, label]);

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
            isActive ? "bg-black" : "bg-black/5",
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
          {icon && <View className="mr-1.5">{icon}</View>}
          <CustomText
            className={cn(
              "font-normal leading-tight",
              isActive ? "text-white" : "text-black/60",
            )}
          >
            {label}
          </CustomText>

          {isActive && onClear ? (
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
            <ChevronDown
              size={16}
              color={isActive ? "#FFFFFF" : "#606060"}
              style={{
                marginLeft: 4,
                transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
              }}
            />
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
                  <View className="rounded-[20px] overflow-hidden">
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
                      snapToInterval={ITEM_HEIGHT}
                      snapToAlignment="center"
                      scrollEventThrottle={16}
                      onMomentumScrollEnd={handleScrollEnd}
                      onScrollEndDrag={handleScrollEnd}
                    >
                      {dropdownOptions!.map((opt, idx) => {
                        const selected = dropdownSelectedLabel === opt.label;
                        return (
                          <Pressable
                            key={`${opt.label}-${idx}`}
                            onPress={() => {
                              onSelectOption?.(opt.value, { source: "press" });
                              closeDropdown();
                            }}
                            style={{ height: ITEM_HEIGHT }}
                            className={cn(
                              isNarrowDropdown
                                ? "px-0 py-4 items-center justify-center"
                                : "px-5 py-4 flex-row items-center justify-between",
                              idx > 0 ? "" : "",
                            )}
                          >
                            <CustomText
                              className={cn(
                                selected
                                  ? "text-black font-semibold"
                                  : "text-black/60",
                                isNarrowDropdown ? "w-full text-center" : "",
                              )}
                              size={18}
                            >
                              {opt.label}
                            </CustomText>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                    <View
                      pointerEvents="none"
                      className="absolute right-0 h-full justify-center px-2"
                    >
                      <RectangleIcon color="#0039FF" />
                    </View>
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
