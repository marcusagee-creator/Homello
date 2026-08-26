import { FC } from "react";
import { Pressable, ActivityIndicator, Keyboard } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

type PressableProps = React.ComponentProps<typeof Pressable>;

interface CustomButtonProps extends PressableProps {
  label?: string;
  loading?: boolean;
  onPressCloseKeyboard?: boolean;
  textClassName?: string;
  textSize?: number | any;
  height?: number;
}

const CustomButton: FC<CustomButtonProps> = ({
  label = "Sign Up",
  className,
  disabled,
  loading = false,
  onPressCloseKeyboard = true,
  textClassName,
  textSize = 16,
  height,
  style,
  children,
  ...pressable
}) => {
  const handlePress: PressableProps["onPress"] = (e) => {
    if (onPressCloseKeyboard) {
      Keyboard.dismiss();
    }
    pressable.onPress?.(e);
  };

  const computedStyle =
    typeof style === "function"
      ? (state: Parameters<NonNullable<typeof style>>[0]) => [
          style(state),
          height ? { height } : null,
        ]
      : [style, height ? { height } : null];

  return (
    <Pressable
      {...pressable}
      onPress={handlePress}
      disabled={disabled || loading}
      style={computedStyle}
      className={cn(
        `w-full bg-primary h-[60px] rounded-[20px] items-center justify-center mb-6 active:opacity-90 `,
        disabled || loading ? "opacity-50" : "",
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#ffffff" />
      ) : children ? (
        children
      ) : (
        <CustomText
          className={cn(
            "text-white font-semibold tracking-tight ",
            textClassName,
          )}
          size={textSize}
        >
          {label}
        </CustomText>
      )}
    </Pressable>
  );
};

export default CustomButton;
