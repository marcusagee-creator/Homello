import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import HomeTabButton from "../components/HomeTabButton";
import DashboardHeader from "../components/DashboardHeader";
import StatusBanner from "../components/StatusBanner";
import ClientMyListingsPanel from "./ClientMyListingsPanel";
import ClientProfessionalsPanel from "./ClientProfessionalsPanel";
import ClientYourAgentCard from "./ClientYourAgentCard";
import ClientMyDealsPanel from "./ClientMyDealsPanel";
import { useAuthStore } from "@/store";
import type { User as AppUser } from "@/lib/graphql/graphql.schema";
import { VerificationStatus } from "@/lib/graphql/graphql.schema";
import { useClientWorkedWith } from "@/hooks/useClientWorkedWith";
import { clientAgentService } from "@/lib/services/clientAgentService";

type ClientDashboardProps = {
  user: AppUser | null;
  isGuest: boolean;
};

type MainTab = "listings" | "professionals";

const ClientDashboard = ({ user, isGuest }: ClientDashboardProps) => {
  const { logoutGuest } = useAuthStore();
  const [mainTab, setMainTab] = useState<MainTab>("listings");

  const {
    savedProperties,
    contactedProperties,
    tourProperties,
    professionals,
    isLoading,
  } = useClientWorkedWith({
    userId: user?.id,
    enabled: !isGuest && !!user?.id,
  });

  const { data: assignedAgent, isLoading: assignedAgentLoading } = useQuery({
    queryKey: ["myAssignedAgent", user?.id],
    queryFn: () => clientAgentService.getMyAssignedAgent(),
    enabled: !isGuest && !!user?.id,
  });

  const { data: deals = [], isLoading: dealsLoading } = useQuery({
    queryKey: ["myDeals", user?.id],
    queryFn: () => clientAgentService.getMyDeals(),
    enabled: !isGuest && !!user?.id,
  });

  const prequalStatus =
    user?.userDetails?.preQualificationDetails?.preQualificationStatus?.status;

  return (
    <View className="flex-1">
      <DashboardHeader
        actionLabel="Browse"
        onActionPress={() => router.navigate("/(tabs)/search")}
      />

      {!isGuest &&
      prequalStatus &&
      prequalStatus !== VerificationStatus.Approved ? (
        <StatusBanner
          title="Get pre-qualified"
          message={`Status: ${prequalStatus}. Finish pre-qualification to strengthen your offers.`}
          actionLabel="Continue"
          onActionPress={() => router.push("/pre-qualification")}
        />
      ) : null}

      <View className="mx-5 mb-2 flex-row border-b border-black/10">
        <HomeTabButton
          label="My listings"
          isActive={mainTab === "listings"}
          onPress={() => setMainTab("listings")}
        />
        <HomeTabButton
          label="Professionals"
          isActive={mainTab === "professionals"}
          onPress={() => setMainTab("professionals")}
        />
      </View>

      {mainTab === "listings" ? (
        <ClientMyListingsPanel
          savedProperties={savedProperties}
          contactedProperties={contactedProperties}
          tourProperties={tourProperties}
          isLoading={isLoading}
          isGuest={isGuest}
          headerExtra={
            !isGuest ? (
              <>
                <ClientYourAgentCard
                  assignedAgent={assignedAgent ?? null}
                  isLoading={assignedAgentLoading}
                />
                <ClientMyDealsPanel deals={deals} isLoading={dealsLoading} />
              </>
            ) : undefined
          }
        />
      ) : (
        <ClientProfessionalsPanel
          professionals={professionals}
          assignedAgent={assignedAgent ?? null}
          isLoading={isLoading || assignedAgentLoading}
          isGuest={isGuest}
          onLogin={() => logoutGuest({ redirectUrl: "/(auth)/sign-in" })}
        />
      )}
    </View>
  );
};

export default ClientDashboard;
