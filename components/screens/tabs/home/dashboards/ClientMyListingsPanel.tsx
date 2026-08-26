import React from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { router } from "expo-router";
import {
  CalendarDays,
  Heart,
  LogIn,
  MessageCircle,
  Search,
  type LucideIcon,
} from "lucide-react-native";
import PropertyListItem from "../components/item/PropertyListItem";
import PropertyListItemSkeleton from "../components/item/PropertyListItemSkeleton";
import DashboardSection from "../components/DashboardSection";
import DashboardEmptyState from "../components/DashboardEmptyState";
import type { Property } from "@/types/property";

type ClientMyListingsPanelProps = {
  savedProperties: Property[];
  contactedProperties: Property[];
  tourProperties: Property[];
  isLoading: boolean;
  isGuest: boolean;
  headerExtra?: React.ReactNode;
};

const handlePress = (item: Property) => {
  router.navigate({
    pathname: "/listing/[id]",
    params: { id: item.id, isMls: item.isMls ? "true" : "false" },
  });
};

const PropertySection = ({
  title,
  icon,
  emptyTitle,
  emptyMessage,
  emptyActionLabel,
  onEmptyAction,
  properties,
  itemType,
}: {
  title: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyMessage: string;
  emptyActionLabel: string;
  onEmptyAction: () => void;
  properties: Property[];
  itemType: "recommended" | "saved" | "recent";
}) => (
  <DashboardSection title={title} icon={icon} count={properties.length}>
    {properties.length === 0 ? (
      <DashboardEmptyState
        icon={icon}
        title={emptyTitle}
        message={emptyMessage}
        actionLabel={emptyActionLabel}
        onActionPress={onEmptyAction}
        compact
      />
    ) : (
      properties.map((item) => (
        <View key={`${title}-${item.id}`} className="px-5">
          <PropertyListItem
            item={item}
            type={itemType}
            onPress={() => handlePress(item)}
          />
        </View>
      ))
    )}
  </DashboardSection>
);

const ClientMyListingsPanel = ({
  savedProperties,
  contactedProperties,
  tourProperties,
  isLoading,
  isGuest,
  headerExtra,
}: ClientMyListingsPanelProps) => {
  if (isGuest) {
    return (
      <View className="flex-1 pt-4">
        <DashboardEmptyState
          icon={LogIn}
          title="Sign in to track homes"
          message="Save homes, contact agents, and request tours — they'll all show up here."
          actionLabel="Log in"
          onActionPress={() => router.push("/(auth)/sign-in")}
        />
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 px-5 pt-4">
        <ActivityIndicator color="#000" className="mb-4" />
        <PropertyListItemSkeleton />
        <PropertyListItemSkeleton />
      </View>
    );
  }

  const hasAny =
    savedProperties.length > 0 ||
    contactedProperties.length > 0 ||
    tourProperties.length > 0;

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 28 }}
    >
      {headerExtra}
      <PropertySection
        title="Saved"
        icon={Heart}
        emptyTitle="No saved homes"
        emptyMessage="Tap the heart on any listing to keep it here for later."
        emptyActionLabel="Find homes"
        onEmptyAction={() => router.navigate("/(tabs)/search")}
        properties={savedProperties}
        itemType="saved"
      />
      <PropertySection
        title="Contacted"
        icon={MessageCircle}
        emptyTitle="No contacted homes"
        emptyMessage="When you reach out about a listing, it will appear in this list."
        emptyActionLabel="Browse homes"
        onEmptyAction={() => router.navigate("/(tabs)/search")}
        properties={contactedProperties}
        itemType="recommended"
      />
      <PropertySection
        title="Tours"
        icon={CalendarDays}
        emptyTitle="No tours yet"
        emptyMessage="Request a tour from a listing page and track it here."
        emptyActionLabel="Browse homes"
        onEmptyAction={() => router.navigate("/(tabs)/search")}
        properties={tourProperties}
        itemType="recent"
      />
    </ScrollView>
  );
};

export default ClientMyListingsPanel;
