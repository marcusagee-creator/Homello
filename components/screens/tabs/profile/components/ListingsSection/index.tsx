import React, { useState } from "react";
import { View, Pressable, ScrollView } from "react-native";
import CustomText from "@/components/text/CustomText";
import ActiveListingsTab from "./tabs/ActiveListingsTab";
import DraftsTab from "./tabs/DraftsTab";
import SoldRentedTab from "./tabs/SoldRentedTab";
import BoughtTab from "./tabs/BoughtTab";
import { User, PropertyListing } from "@/lib/graphql/graphql.schema";

interface ListingsSectionProps {
  allowEdit?: boolean;
  user?: User;
  properties?: PropertyListing[];
}

const ListingsSection: React.FC<ListingsSectionProps> = ({
  allowEdit = true,
  user,
  properties,
}) => {
  const allTabs = ["Active Listings", "Drafts", "Sold/Rented", "Bought"];

  // Only show public tabs when not editable
  const tabs = allowEdit ? allTabs : ["Active Listings", "Sold/Rented"];

  const [activeTab, setActiveTab] = useState(tabs[0]);

  const renderContent = () => {
    switch (activeTab) {
      case "Active Listings":
        return (
          <ActiveListingsTab
            userId={user?.id ?? undefined}
            properties={properties}
          />
        );
      case "Drafts":
        return <DraftsTab />;
      case "Sold/Rented":
        return (
          <SoldRentedTab
            userId={user?.id ?? undefined}
            properties={properties}
          />
        );
      case "Bought":
        return <BoughtTab />;
      default:
        return (
          <View className="py-10 items-center justify-center">
            <CustomText size="sm" className="text-muted">
              No items in {activeTab}
            </CustomText>
          </View>
        );
    }
  };

  return (
    <View className="bg-white rounded-[21px] pt-5 mt-5 shadow-sm border border-border overflow-hidden">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="border-b border-border"
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        <View className="flex-row">
          {tabs.map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`pb-3 mr-5 ${tab === activeTab ? "border-b-2 border-primary" : ""}`}
            >
              <CustomText
                size="sm"
                className={`${tab === activeTab ? "text-primary font-medium" : "text-muted font-medium"}`}
              >
                {tab}
              </CustomText>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View className="p-4">{renderContent()}</View>
    </View>
  );
};

export default ListingsSection;
