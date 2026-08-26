import React, { useMemo } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import useInsets from "@/hooks/useInsets";
import { useAuthStore } from "@/store";
import { useUser } from "@/contexts";
import {
  getPrimaryRole,
} from "@/utils/permissions/auth-abac";
import { Role } from "@/lib/graphql/graphql.schema";
import ClientDashboard from "./dashboards/ClientDashboard";
import AgentDashboard from "./dashboards/AgentDashboard";
import LenderDashboard from "./dashboards/LenderDashboard";
import ContractorDashboard from "./dashboards/ContractorDashboard";
import InspectorDashboard from "./dashboards/InspectorDashboard";

const HomeScreen = () => {
  const { top } = useInsets();
  const { user } = useUser();
  const { isGuest } = useAuthStore();

  const primaryRole = useMemo(() => {
    if (isGuest || !user) return Role.Client;
    return getPrimaryRole(user.roles) ?? Role.Client;
  }, [isGuest, user]);

  const dashboard = useMemo(() => {
    if (isGuest || !user) {
      return <ClientDashboard user={user} isGuest />;
    }

    switch (primaryRole) {
      case Role.Agent:
        return <AgentDashboard user={user} />;
      case Role.Lender:
        return <LenderDashboard user={user} />;
      case Role.Contractor:
        return <ContractorDashboard user={user} />;
      case Role.Inspector:
        return <InspectorDashboard user={user} />;
      case Role.Client:
      case Role.Admin:
      default:
        return <ClientDashboard user={user} isGuest={false} />;
    }
  }, [isGuest, user, primaryRole]);

  return (
    <View style={{ flex: 1, paddingTop: top }} className="flex-1 bg-white">
      <StatusBar style="dark" />
      {dashboard}
    </View>
  );
};

export default HomeScreen;
