import React, { useMemo } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, MessageSquare, UserRound, Users } from "lucide-react-native";
import type { User as AppUser } from "@/lib/graphql/graphql.schema";
import { VerificationStatus } from "@/lib/graphql/graphql.schema";
import { chatService } from "@/lib/services/chatService";
import DashboardHeader from "../components/DashboardHeader";
import DashboardSection from "../components/DashboardSection";
import DashboardListRow from "../components/DashboardListRow";
import DashboardEmptyState from "../components/DashboardEmptyState";
import StatusBanner from "../components/StatusBanner";
import StatStrip from "../components/StatStrip";
import DashboardHorizontalTabs from "../components/DashboardHorizontalTabs";
import { useAuthStore } from "@/store";

type LenderDashboardProps = {
  user: AppUser;
};

const LenderDashboard = ({ user }: LenderDashboardProps) => {
  const currentUserId = useAuthStore((s) => s.userId);
  const professionalStatus =
    user.userDetails?.professionalDetails?.[0]?.professionalStatus?.status;
  const isApproved = professionalStatus === VerificationStatus.Approved;

  const { data: inbox = [], isLoading } = useQuery({
    queryKey: ["inbox", "lender-dashboard", currentUserId],
    queryFn: () => chatService.getInbox(20),
    enabled: !!currentUserId,
  });

  const borrowerChats = useMemo(() => {
    return inbox.filter((entry) => {
      const role = (entry.participantRole || "").toLowerCase();
      return (
        role.includes("client") ||
        role.includes("borrower") ||
        role.includes("buyer") ||
        !role
      );
    });
  }, [inbox]);

  const unreadCount = useMemo(
    () => borrowerChats.reduce((sum, e) => sum + (e.unreadCount || 0), 0),
    [borrowerChats],
  );

  const connectedBuyers = useMemo(() => {
    const ids = new Set<string>();
    for (const entry of borrowerChats) {
      for (const p of entry.conversation.participants) {
        if (p.userId && p.userId !== currentUserId) ids.add(p.userId);
      }
    }
    return ids.size;
  }, [borrowerChats, currentUserId]);

  const renderChatRow = (
    entry: (typeof borrowerChats)[number],
    keyPrefix = "",
  ) => {
    const other = entry.conversation.participants.find(
      (p) => p.userId !== currentUserId,
    );
    const name = other
      ? `${other.firstName || ""} ${other.lastName || ""}`.trim()
      : entry.conversation.name || "Borrower";

    return (
      <DashboardListRow
        key={`${keyPrefix}${entry.conversation.id}`}
        title={name || "Borrower"}
        subtitle={entry.conversation.lastMessage?.text || "No messages yet"}
        meta={
          entry.unreadCount > 0
            ? `${entry.unreadCount} unread`
            : keyPrefix
              ? undefined
              : "Connected"
        }
        onPress={() =>
          router.push({
            pathname: "/chat-room/[id]",
            params: { id: entry.conversation.id },
          })
        }
      />
    );
  };

  return (
    <View className="flex-1">
      <DashboardHeader
        actionLabel="Profile"
        onActionPress={() => router.navigate("/(tabs)/profile")}
      />

      {!isApproved ? (
        <StatusBanner
          title="Awaiting approval"
          message={`Status: ${professionalStatus || "Pending"}. You'll appear in the lender directory after approval.`}
          actionLabel="Continue verification"
          onActionPress={() => router.navigate("/professional-account/details")}
        />
      ) : null}

      <StatStrip
        items={[
          { label: "Buyers", value: connectedBuyers },
          { label: "Threads", value: borrowerChats.length },
          { label: "Unread", value: unreadCount },
          {
            label: "Status",
            value: isApproved ? "Live" : "Pending",
          },
        ]}
      />

      <DashboardHorizontalTabs
        defaultTabId="buyers"
        tabs={[
          {
            id: "buyers",
            label: "Buyers",
            badge: connectedBuyers,
            content: (
              <DashboardSection
                title="Connected buyers"
                icon={Users}
                count={connectedBuyers}
                seeAllLabel="See all"
                onSeeAll={() => router.navigate("/(tabs)/chat")}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : borrowerChats.length === 0 ? (
                  <DashboardEmptyState
                    icon={Users}
                    title="No connected buyers yet"
                    message="Buyers who reach you from Homello will appear here as conversations."
                    actionLabel="Open chat"
                    onActionPress={() => router.navigate("/(tabs)/chat")}
                    compact
                  />
                ) : (
                  borrowerChats.slice(0, 6).map((entry) => renderChatRow(entry, "buyer-"))
                )}
              </DashboardSection>
            ),
          },
          {
            id: "messages",
            label: "Messages",
            badge: unreadCount,
            content: (
              <>
                <DashboardSection
                  title="Borrower conversations"
                  icon={MessageSquare}
                  count={borrowerChats.length}
                  seeAllLabel="See all"
                  onSeeAll={() => router.navigate("/(tabs)/chat")}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#000" className="my-4" />
                  ) : borrowerChats.length === 0 ? (
                    <DashboardEmptyState
                      icon={MessageSquare}
                      title="No borrower messages"
                      message="When clients contact you from the lender directory, conversations appear here."
                      actionLabel="Open chat"
                      onActionPress={() => router.navigate("/(tabs)/chat")}
                      compact
                    />
                  ) : (
                    borrowerChats.slice(0, 8).map((entry) => renderChatRow(entry))
                  )}
                </DashboardSection>

                <DashboardSection
                  title="Unread"
                  icon={MessageSquare}
                  count={unreadCount}
                >
                  {unreadCount === 0 ? (
                    <DashboardEmptyState
                      icon={MessageSquare}
                      title="You're all caught up"
                      message="Unread borrower messages will be highlighted in this section."
                      compact
                    />
                  ) : (
                    borrowerChats
                      .filter((e) => e.unreadCount > 0)
                      .slice(0, 5)
                      .map((entry) => renderChatRow(entry, "unread-"))
                  )}
                </DashboardSection>
              </>
            ),
          },
          {
            id: "profile",
            label: "Profile",
            content: (
              <DashboardSection
                title="Credentials"
                icon={isApproved ? BadgeCheck : UserRound}
                seeAllLabel="Manage"
                onSeeAll={() => router.navigate("/(tabs)/profile")}
              >
                <DashboardEmptyState
                  icon={isApproved ? BadgeCheck : UserRound}
                  title={isApproved ? "Profile is live" : "Complete your profile"}
                  message={
                    isApproved
                      ? "Borrowers can find you in the Homello lender directory."
                      : "Add licenses and keep your professional details up to date."
                  }
                  actionLabel={isApproved ? "View public profile" : "Open profile"}
                  onActionPress={() => {
                    if (isApproved && user.id) {
                      router.push({
                        pathname: "/profile/[id]",
                        params: { id: user.id, role: "Lender" },
                      });
                      return;
                    }
                    router.navigate("/(tabs)/profile");
                  }}
                  compact
                />
              </DashboardSection>
            ),
          },
        ]}
      />
    </View>
  );
};

export default LenderDashboard;
