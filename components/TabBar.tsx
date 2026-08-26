import { View, TouchableOpacity, StyleSheet, type LayoutChangeEvent } from "react-native";
import {
  BottomTabBarHeightCallbackContext,
  type BottomTabBarProps,
} from "@react-navigation/bottom-tabs";
import React, { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import useInsets from "@/hooks/useInsets";
import SearchIcon from "@/assets/icons/tab/SearchIcon";
import ChatIcon from "@/assets/icons/tab/ChatIcon";
import UserIcon from "@/assets/icons/tab/UserIcon";
import NotificationIcon from "@/assets/icons/home/NotificationIcon";
import TabBarPlusMenuButton from "@/components/TabBarPlusMenuButton";
import CustomText from "@/components/text/CustomText";
import { notificationService } from "@/lib/services/notificationService";
import { useAuthStore } from "@/store";

export default function TabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const { bottom } = useInsets();
  const user = useAuthStore((s) => s.user);
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);

  const onLayout = (e: LayoutChangeEvent) => {
    const height = Math.round(e.nativeEvent.layout.height);
    onHeightChange?.(height);
  };

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["unreadNotificationCount", user?.id],
    queryFn: () => notificationService.myUnreadNotificationCount(),
    refetchInterval: 30000,
    enabled: !!user?.id,
  });

  const icons: Record<string, (props: any) => JSX.Element> = {
    search: (props) => <SearchIcon {...props} />,
    chat: (props) => <ChatIcon {...props} />,
    notifications: (props) => <NotificationIcon {...props} />,
    profile: (props) => <UserIcon {...props} />,
  };

  // Visual order: Search, Message, Home (center), Notifications, Profile
  const leftRouteNames = ["search", "chat"];
  const rightRouteNames = ["notifications", "profile"];
  const leftRoutes = leftRouteNames
    .map((name) => state.routes.find((route) => route.name === name))
    .filter((route): route is (typeof state.routes)[number] => !!route);
  const rightRoutes = rightRouteNames
    .map((name) => state.routes.find((route) => route.name === name))
    .filter((route): route is (typeof state.routes)[number] => !!route);

  const renderTab = (route: (typeof state.routes)[number]) => {
    const { options } = descriptors[route.key];
    const isFocused = state.routes[state.index]?.key === route.key;
    const onPress = () => {
      const event = navigation.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });
      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name, route.params);
      }
    };
    const onLongPress = () => {
      navigation.emit({
        type: "tabLongPress",
        target: route.key,
      });
    };
    const IconComponent = icons[route.name] || (() => null);
    return (
      <TouchableOpacity
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        testID={options.tabBarButtonTestID}
        onPress={onPress}
        onLongPress={onLongPress}
        style={styles.tabItem}
      >
        <View>
          <IconComponent
            color={isFocused ? "#0E101F" : "#9E9E9E"}
            fill={isFocused ? "#0E101F" : "none"}
            size={26}
          />
          {route.name === "notifications" && unreadCount > 0 ? (
            <View style={styles.badge}>
              <CustomText size={9} className="text-white font-bold">
                {unreadCount > 99 ? "99+" : String(unreadCount)}
              </CustomText>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  const homeRoute = state.routes.find((route) => route.name === "index");
  const isHomeFocused = !!homeRoute && state.routes[state.index]?.key === homeRoute.key;

  const onHomePress = () => {
    if (!homeRoute) return;
    const event = navigation.emit({
      type: "tabPress",
      target: homeRoute.key,
      canPreventDefault: true,
    });
    if (!isHomeFocused && !event.defaultPrevented) {
      navigation.navigate(homeRoute.name, homeRoute.params);
    }
  };

  return (
    <View
      onLayout={onLayout}
      style={[styles.tabBar, { paddingBottom: bottom + 10 }]}
    >
      <View style={styles.sideGroup}>{leftRoutes.map(renderTab)}</View>

      <TabBarPlusMenuButton
        buttonStyle={[
          styles.plusButton,
          isHomeFocused
            ? { backgroundColor: "#0039FF" }
            : {
                backgroundColor: "#FFFFFF",
                borderWidth: 1,
                borderColor: "#0039FF",
              },
        ]}
        iconColor={isHomeFocused ? "#FFFFFF" : "#0039FF"}
        onPress={onHomePress}
      />

      <View style={styles.sideGroup}>{rightRoutes.map(renderTab)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
    alignItems: "center",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sideGroup: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
  },
  plusButton: {
    height: 40,
    paddingHorizontal: 26,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 12,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#0039FF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
});
