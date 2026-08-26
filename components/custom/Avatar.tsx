import PersonIcon from "@/assets/icons/PersonIcon";
import { cn } from "@/utils/cn";
import React from "react";
import { Text, View, Image } from "react-native";

interface AvatarProps {
  img?: string;
  alt?: string;
  fullName?: string;
  className?: string;
  innerClassName?: string;
  width?: number;
  height?: number;
  showDefaultAvatar?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({
  img,
  alt,
  fullName,
  className,
  innerClassName,
  width,
  height,
  showDefaultAvatar = true,
}) => {
  const getInitialsFromFullName = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("");
    return initials || undefined;
  };
  return (
    <View
      className={cn(
        "relative h-10 w-10 rounded-full flex items-center justify-center",
        img?.trim() ? "" : "border border-black/10",
        className,
      )}
      style={width || height ? { width, height } : undefined}
    >
      {img?.trim() ? (
        <Image
          source={{ uri: img }}
          className={cn("size-10 rounded-3xl", innerClassName)}
          accessibilityLabel={alt || `${fullName} avatar`}
          style={width || height ? { width: width, height: height } : undefined}
          resizeMode="cover"
        />
      ) : showDefaultAvatar ? (
        <View>
          <PersonIcon size={height ? height - 20 : 20} />
        </View>
      ) : (
        <Text
          className={cn(
            "font-medium text-center  leading-none ",
            innerClassName,
          )}
          style={height ? { lineHeight: height, width: height } : undefined}
        >
          {fullName ? getInitialsFromFullName(fullName) : "AT"}
        </Text>
      )}
    </View>
  );
};

export default Avatar;
