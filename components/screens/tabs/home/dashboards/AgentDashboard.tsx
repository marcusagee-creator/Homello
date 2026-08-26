import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  Share,
  View,
} from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import {
  CalendarDays,
  ChevronRight,
  CreditCard,
  FileStack,
  Handshake,
  HousePlus,
  MessageSquare,
  AlertTriangle,
  Clock,
  Users,
} from "lucide-react-native";
import client from "@/lib/ApolloClient";
import { myPropertiesQuery } from "@/lib/graphql/propertyQueries";
import type {
  PropertyListing,
  User as AppUser,
} from "@/lib/graphql/graphql.schema";
import { VerificationStatus } from "@/lib/graphql/graphql.schema";
import { tourService } from "@/lib/services/tourService";
import { chatService } from "@/lib/services/chatService";
import CustomText from "@/components/text/CustomText";
import DashboardHeader from "../components/DashboardHeader";
import DashboardSection from "../components/DashboardSection";
import DashboardListRow from "../components/DashboardListRow";
import DashboardEmptyState from "../components/DashboardEmptyState";
import StatusBanner from "../components/StatusBanner";
import StatStrip from "../components/StatStrip";
import DashboardHorizontalTabs from "../components/DashboardHorizontalTabs";
import { useAuthStore } from "@/store";
import { clientAgentService } from "@/lib/services/clientAgentService";
import { billingService } from "@/lib/services/billingService";
import Toast from "react-native-toast-message";
import { mapInboxProfessionals } from "@/hooks/useClientWorkedWith";
import AgentServicesPanel from "./AgentServicesPanel";
import EllieInsightCard from "./EllieInsightCard";
import {
  AgentMyDealsSection,
  AgentNeedsAttentionSection,
} from "./ClientMyDealsPanel";

type AgentDashboardProps = {
  user: AppUser;
};

const AgentDashboard = ({ user }: AgentDashboardProps) => {
  const currentUserId = useAuthStore((s) => s.userId);
  const professionalStatus =
    user.userDetails?.professionalDetails?.[0]?.professionalStatus?.status;
  const isApproved = professionalStatus === VerificationStatus.Approved;

  const { data: deals = [], isLoading: dealsLoading } = useQuery({
    queryKey: ["agentDeals", currentUserId],
    queryFn: () => clientAgentService.getAgentDeals(),
    enabled: !!currentUserId,
  });

  const { data: listings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ["myProperties", "dashboard"],
    queryFn: async () => {
      const res = await client.query<{ myProperties: PropertyListing[] | null }>({
        query: myPropertiesQuery,
        fetchPolicy: "network-only",
      });
      return res.data?.myProperties ?? [];
    },
  });

  const activeListings = useMemo(
    () => listings.filter((l) => l.isActive),
    [listings],
  );
  const draftListings = useMemo(
    () => listings.filter((l) => !l.isActive),
    [listings],
  );

  const { data: tours = [], isLoading: toursLoading } = useQuery({
    queryKey: ["myScheduledTours", "agent"],
    queryFn: () => tourService.getMyScheduledTours(),
  });

  const upcomingShowings = useMemo(
    () =>
      tours.filter(
        (t) => t.status !== "Cancelled" && t.status !== "Completed",
      ),
    [tours],
  );

  const { data: inbox = [], isLoading: inboxLoading } = useQuery({
    queryKey: ["inbox", "agent-dashboard", currentUserId],
    queryFn: () => chatService.getInbox(50),
    enabled: !!currentUserId,
  });

  const workedWithPros = useMemo(
    () => mapInboxProfessionals(inbox, currentUserId ?? null),
    [inbox, currentUserId],
  );

  const { data: agentClients = [], isLoading: clientsLoading } = useQuery({
    queryKey: ["agentClients", currentUserId],
    queryFn: () => clientAgentService.getAgentClients(),
    enabled: !!currentUserId,
  });

  const { data: subscription } = useQuery({
    queryKey: ["myAgentSubscription", currentUserId],
    queryFn: () => billingService.getMySubscription(),
    enabled: !!currentUserId,
  });

  const summary = useMemo(() => {
    const activeDeals = deals.filter(
      (d) => d.dealStatus !== "cancelled" && d.dealStatus !== "closed",
    );
    const needAttention = deals.reduce(
      (sum, d) => sum + (d.attentionItems?.length ?? 0),
      0,
    );
    const closingThisMonth = deals.filter((d) => d.closingThisMonth).length;
    const overdue = deals.reduce((sum, d) => sum + (d.overdueCount ?? 0), 0);
    return { activeDeals: activeDeals.length, needAttention, closingThisMonth, overdue };
  }, [deals]);

  const attentionCount = useMemo(
    () =>
      deals.reduce((sum, d) => sum + (d.attentionItems?.length ?? 0), 0),
    [deals],
  );

  const listingsBadge = useMemo(
    () =>
      inbox.length + upcomingShowings.length + activeListings.length,
    [inbox.length, upcomingShowings.length, activeListings.length],
  );

  const clientsBadge = agentClients.length;

  const handleCopyInvite = async () => {
    try {
      const link = await clientAgentService.createInviteLink();
      if (!link?.inviteUrl) return;

      if (
        Platform.OS === "web" &&
        typeof navigator !== "undefined" &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(link.inviteUrl);
        Toast.show({
          type: "success",
          text1: "Invite link copied",
          text2: "Share it with clients so they join connected to you.",
        });
        return;
      }

      await Share.share(
        Platform.OS === "ios"
          ? { url: link.inviteUrl, message: link.inviteUrl }
          : { message: link.inviteUrl },
      );
    } catch (err: any) {
      if (err?.message !== "User did not share") {
        Toast.show({
          type: "error",
          text1: "Could not create invite",
          text2: err?.message || "Try again later.",
        });
      }
    }
  };

  const renderListingRow = (listing: PropertyListing) => {
    const photo =
      Array.isArray(listing.photos) && listing.photos[0]
        ? typeof listing.photos[0] === "string"
          ? listing.photos[0]
          : (listing.photos[0] as any)?.url
        : null;
    const address = [listing.address?.streetAddress, listing.address?.city]
      .filter(Boolean)
      .join(", ");

    return (
      <Pressable
        key={listing.id}
        onPress={() =>
          router.navigate({
            pathname: "/listing/[id]",
            params: {
              id: listing.id!,
              isMls: listing.isMls ? "true" : "false",
            },
          })
        }
        className="mx-5 mb-2.5 flex-row items-center border border-[#00000012] rounded-[14px] overflow-hidden bg-white"
      >
        <View className="w-[72px] h-[72px] bg-gray-100">
          {photo ? (
            <Image
              source={{ uri: photo }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : null}
        </View>
        <View className="flex-1 px-3 py-2.5">
          <CustomText className="font-semibold text-black" size={14} numberOfLines={1}>
            {listing.title || address || "Listing"}
          </CustomText>
          <CustomText className="text-black/45 mt-0.5" size={12} numberOfLines={1}>
            {address || "Address TBD"}
          </CustomText>
          <CustomText className="text-black font-medium mt-1" size={13}>
            {listing.price != null
              ? `$${Number(listing.price).toLocaleString()}`
              : "Price TBD"}
          </CustomText>
        </View>
        <View className="pr-3">
          <ChevronRight size={18} color="#B0B0B0" />
        </View>
      </Pressable>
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
          title="Professional verification"
          message={`Status: ${professionalStatus || "Pending"}. Full deal tools unlock after approval.`}
          actionLabel="Continue verification"
          onActionPress={() => router.navigate("/professional-account/details")}
        />
      ) : null}

      <DashboardHorizontalTabs
        defaultTabId="deals"
        tabs={[
          {
            id: "deals",
            label: "Deals",
            badge: attentionCount,
            content: (
              <>
                {dealsLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : (
                  <StatStrip
                    layout="grid"
                    items={[
                      {
                        label: "Active Deals",
                        value: summary.activeDeals,
                        icon: Handshake,
                      },
                      {
                        label: "Need Attention",
                        value: summary.needAttention,
                        icon: AlertTriangle,
                      },
                      {
                        label: "Closing This Month",
                        value: summary.closingThisMonth,
                        icon: CalendarDays,
                      },
                      {
                        label: "Overdue",
                        value: summary.overdue,
                        icon: Clock,
                      },
                    ]}
                  />
                )}
                <AgentNeedsAttentionSection deals={deals} isLoading={dealsLoading} />
                <AgentMyDealsSection deals={deals} isLoading={dealsLoading} />
                <EllieInsightCard deals={deals} />
              </>
            ),
          },
          {
            id: "clients",
            label: "Clients",
            badge: clientsBadge,
            content: (
              <DashboardSection
                title="My clients"
                icon={Users}
                count={agentClients.length}
                seeAllLabel="Invite"
                onSeeAll={handleCopyInvite}
              >
                {clientsLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : agentClients.length === 0 ? (
                  <DashboardEmptyState
                    icon={Users}
                    title="No assigned clients yet"
                    message="Share your invite link so clients join Homello connected to you."
                    actionLabel="Copy invite link"
                    onActionPress={handleCopyInvite}
                    compact
                  />
                ) : (
                  agentClients.map((rel) => (
                    <DashboardListRow
                      key={rel.id}
                      title={`Client ${rel.clientId.slice(-6)}`}
                      subtitle={rel.relationshipSource?.replace("_", " ") || "Client"}
                      meta={rel.relationshipStatus}
                    />
                  ))
                )}
              </DashboardSection>
            ),
          },
          {
            id: "services",
            label: "Services",
            content: (
              <AgentServicesPanel
                professionals={workedWithPros}
                deals={deals}
                isLoading={inboxLoading || dealsLoading}
              />
            ),
          },
          {
            id: "listings",
            label: "Listings",
            badge: listingsBadge,
            content: (
              <>
                <DashboardSection
                  title="Partner subscription"
                  icon={CreditCard}
                  seeAllLabel={subscription?.status === "active" ? "Manage" : "Subscribe"}
                  onSeeAll={() => {
                    if (subscription?.status === "active") {
                      billingService.openPortal();
                    } else {
                      billingService.openCheckout();
                    }
                  }}
                >
                  <View className="mx-5 mb-2 border border-[#00000012] rounded-[14px] px-3.5 py-3 bg-white">
                    <CustomText className="font-semibold text-black" size={14}>
                      {subscription?.status === "active"
                        ? "Active partner plan"
                        : "Subscribe to receive Homello leads"}
                    </CustomText>
                    <CustomText className="text-black/50 mt-1" size={12}>
                      {subscription?.status === "active"
                        ? `${subscription.activeLeadCount}/${subscription.leadCapacity} active leads`
                        : "Eligible subscribed agents receive organic Homello consumer leads."}
                    </CustomText>
                  </View>
                </DashboardSection>

                <DashboardSection
                  title="Active listings"
                  icon={HousePlus}
                  count={activeListings.length}
                  seeAllLabel="Post"
                  onSeeAll={() => router.push("/post-property/basic-details")}
                >
                  {listingsLoading ? (
                    <ActivityIndicator color="#000" className="my-4" />
                  ) : activeListings.length === 0 ? (
                    <DashboardEmptyState
                      icon={HousePlus}
                      title="No active listings"
                      message="Post a property to start receiving inquiries and tour requests."
                      actionLabel="Post a property"
                      onActionPress={() => router.push("/post-property/basic-details")}
                      compact
                    />
                  ) : (
                    activeListings.slice(0, 5).map(renderListingRow)
                  )}
                </DashboardSection>

                <DashboardSection
                  title="Drafts"
                  icon={FileStack}
                  count={draftListings.length}
                  seeAllLabel="See all"
                  onSeeAll={() => router.navigate("/(tabs)/profile")}
                >
                  {listingsLoading ? (
                    <ActivityIndicator color="#000" className="my-4" />
                  ) : draftListings.length === 0 ? (
                    <DashboardEmptyState
                      icon={FileStack}
                      title="No drafts"
                      message="Unfinished listings stay here until you publish them."
                      actionLabel="Start a listing"
                      onActionPress={() => router.push("/post-property/basic-details")}
                      compact
                    />
                  ) : (
                    draftListings.slice(0, 5).map(renderListingRow)
                  )}
                </DashboardSection>

                <DashboardSection
                  title="Showings"
                  icon={CalendarDays}
                  count={upcomingShowings.length}
                  seeAllLabel="See all"
                  onSeeAll={() => router.push("/tour")}
                >
                  {toursLoading ? (
                    <ActivityIndicator color="#000" className="my-4" />
                  ) : upcomingShowings.length === 0 ? (
                    <DashboardEmptyState
                      icon={CalendarDays}
                      title="No upcoming showings"
                      message="Tour requests on your listings will appear in this section."
                      compact
                    />
                  ) : (
                    upcomingShowings.slice(0, 5).map((tour) => (
                      <DashboardListRow
                        key={tour.id}
                        title={
                          tour.date
                            ? moment(tour.date).format("ddd, MMM D")
                            : "Date TBD"
                        }
                        subtitle={tour.time || "Time TBD"}
                        meta={tour.status || "Scheduled"}
                        onPress={() => router.push("/tour")}
                      />
                    ))
                  )}
                </DashboardSection>

                <DashboardSection
                  title="Inquiries"
                  icon={MessageSquare}
                  count={inbox.length}
                  seeAllLabel="See all"
                  onSeeAll={() => router.navigate("/(tabs)/chat")}
                >
                  {inboxLoading ? (
                    <ActivityIndicator color="#000" className="my-4" />
                  ) : inbox.length === 0 ? (
                    <DashboardEmptyState
                      icon={MessageSquare}
                      title="No inquiries yet"
                      message="Leads from Contact Agent and listing chats will show up here."
                      actionLabel="Open chat"
                      onActionPress={() => router.navigate("/(tabs)/chat")}
                      compact
                    />
                  ) : (
                    inbox.slice(0, 5).map((entry) => {
                      const other = entry.conversation.participants.find(
                        (p) => p.userId !== currentUserId,
                      );
                      const name = other
                        ? `${other.firstName || ""} ${other.lastName || ""}`.trim()
                        : entry.conversation.name || "Inquiry";
                      return (
                        <DashboardListRow
                          key={entry.conversation.id}
                          title={name || "Inquiry"}
                          subtitle={
                            entry.conversation.lastMessage?.text || "No messages yet"
                          }
                          meta={
                            entry.unreadCount > 0
                              ? `${entry.unreadCount} unread`
                              : undefined
                          }
                          onPress={() =>
                            router.push({
                              pathname: "/chat-room/[id]",
                              params: { id: entry.conversation.id },
                            })
                          }
                        />
                      );
                    })
                  )}
                </DashboardSection>
              </>
            ),
          },
        ]}
      />
    </View>
  );
};

export default AgentDashboard;
