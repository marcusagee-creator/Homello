import React from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { ChevronRight, UserRound } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import Avatar from "@/components/custom/Avatar";
import DashboardSection from "../components/DashboardSection";
import type { AssignedAgentInfo } from "@/lib/services/clientAgentService";

type ClientYourAgentCardProps = {
  assignedAgent: AssignedAgentInfo | null;
  isLoading?: boolean;
};

const ClientYourAgentCard = ({
  assignedAgent,
  isLoading,
}: ClientYourAgentCardProps) => {
  if (isLoading) return null;

  if (!assignedAgent) {
    return (
      <DashboardSection title="Your Agent" icon={UserRound}>
        <View className="mx-5 mb-2 border border-[#00000012] rounded-[14px] px-4 py-4 bg-white">
          <CustomText className="text-black/60" size={13}>
            No agent assigned yet. Contact a listing or choose an agent to get started.
          </CustomText>
          <Pressable
            onPress={() => router.navigate("/agents/select-agent")}
            className="mt-3"
          >
            <CustomText className="text-primary font-semibold" size={14}>
              Find an agent
            </CustomText>
          </Pressable>
        </View>
      </DashboardSection>
    );
  }

  const name = `${assignedAgent.agent.firstName ?? ""} ${assignedAgent.agent.lastName ?? ""}`.trim() || "Your agent";

  return (
    <DashboardSection title="Your Agent" icon={UserRound}>
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/profile/[id]",
            params: { id: assignedAgent.agent.id, role: "Agent" },
          })
        }
        className="mx-5 mb-2 flex-row items-center border border-primary/20 rounded-[14px] px-3.5 py-3 bg-[#0038FF08]"
      >
        <Avatar
          img={assignedAgent.agent.profileImage?.url}
          fullName={name}
          width={48}
          height={48}
          showDefaultAvatar
          className="rounded-full"
          innerClassName="rounded-full"
        />
        <View className="flex-1 ml-3 mr-2">
          <CustomText className="font-semibold text-black" size={14}>
            {name}
          </CustomText>
          <CustomText className="text-black/50 mt-1" size={12}>
            Your assigned Homello agent
          </CustomText>
        </View>
        <ChevronRight size={18} color="#0039FF" />
      </Pressable>
    </DashboardSection>
  );
};

export default ClientYourAgentCard;
