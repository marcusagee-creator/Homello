import React, { useMemo } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { Award, ClipboardList, Wrench } from "lucide-react-native";
import type { User as AppUser } from "@/lib/graphql/graphql.schema";
import { VerificationStatus } from "@/lib/graphql/graphql.schema";
import { repairService } from "@/lib/services/repairService";
import CustomText from "@/components/text/CustomText";
import DashboardHeader from "../components/DashboardHeader";
import DashboardSection from "../components/DashboardSection";
import DashboardListRow from "../components/DashboardListRow";
import DashboardEmptyState from "../components/DashboardEmptyState";
import StatusBanner from "../components/StatusBanner";
import StatStrip from "../components/StatStrip";
import DashboardHorizontalTabs from "../components/DashboardHorizontalTabs";

type ContractorDashboardProps = {
  user: AppUser;
};

const ContractorDashboard = ({ user }: ContractorDashboardProps) => {
  const professionalStatus =
    user.userDetails?.professionalDetails?.[0]?.professionalStatus?.status;
  const isApproved = professionalStatus === VerificationStatus.Approved;

  const { data: quotes = [], isLoading: quotesLoading } = useQuery({
    queryKey: ["myContractorQuoteRequests", "dashboard"],
    queryFn: () => repairService.myContractorQuoteRequests(),
  });

  const { data: appointments = [], isLoading: apptsLoading } = useQuery({
    queryKey: ["myContractorAppointments", "dashboard"],
    queryFn: () => repairService.myContractorAppointments(),
  });

  const { data: reliability, isLoading: reliabilityLoading } = useQuery({
    queryKey: ["providerReliability", user.id],
    queryFn: () => repairService.getReliability(user.id!),
    enabled: !!user.id,
  });

  const pendingQuotes = useMemo(
    () => quotes.filter((q: any) => q.status === "Pending"),
    [quotes],
  );

  const upcomingJobs = useMemo(
    () =>
      appointments.filter(
        (a: any) =>
          a.status !== "Cancelled" &&
          a.status !== "ClientConfirmed" &&
          a.status !== "WorkComplete",
      ),
    [appointments],
  );

  const quotesSent = useMemo(
    () =>
      quotes.filter(
        (q: any) =>
          q.status === "Accepted" ||
          q.status === "Submitted" ||
          q.status === "BidSubmitted",
      ).length,
    [quotes],
  );

  const jobsWon = reliability?.jobsCompleted ?? 0;

  return (
    <View className="flex-1">
      <DashboardHeader
        actionLabel="Profile"
        onActionPress={() => router.navigate("/(tabs)/profile")}
      />

      {!isApproved ? (
        <StatusBanner
          title="Awaiting approval"
          message={`Status: ${professionalStatus || "Pending"}. Job queues unlock after verification.`}
          actionLabel="Continue verification"
          onActionPress={() => router.navigate("/professional-account/details")}
        />
      ) : null}

      <StatStrip
        items={[
          { label: "New Opps", value: pendingQuotes.length },
          { label: "Quotes Sent", value: quotesSent },
          { label: "Jobs Won", value: jobsWon },
          { label: "Active Jobs", value: upcomingJobs.length },
        ]}
      />

      <DashboardHorizontalTabs
        defaultTabId="opportunities"
        tabs={[
          {
            id: "opportunities",
            label: "Opportunities",
            badge: pendingQuotes.length,
            content: (
              <DashboardSection
                title="New Opportunities"
                icon={ClipboardList}
                count={pendingQuotes.length}
                seeAllLabel="See all"
                onSeeAll={() => router.push("/inspection/contractor-quotes")}
              >
                {quotesLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : pendingQuotes.length === 0 ? (
                  <DashboardEmptyState
                    icon={ClipboardList}
                    title="No open quotes"
                    message="New repair quote invitations from homeowners will appear here."
                    actionLabel="Open quotes"
                    onActionPress={() => router.push("/inspection/contractor-quotes")}
                    compact
                  />
                ) : (
                  pendingQuotes.slice(0, 5).map((q: any) => (
                    <DashboardListRow
                      key={q.id}
                      title="Quote request"
                      subtitle={`Status: ${q.status}`}
                      meta={
                        q.deadline
                          ? `Due ${moment(q.deadline).format("MMM D")}`
                          : undefined
                      }
                      onPress={() => router.push("/inspection/contractor-quotes")}
                    />
                  ))
                )}
              </DashboardSection>
            ),
          },
          {
            id: "jobs",
            label: "Jobs",
            badge: upcomingJobs.length,
            content: (
              <DashboardSection
                title="Active Jobs"
                icon={Wrench}
                count={upcomingJobs.length}
                seeAllLabel="See all"
                onSeeAll={() => router.push("/inspection/provider-appointments")}
              >
                {apptsLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : upcomingJobs.length === 0 ? (
                  <DashboardEmptyState
                    icon={Wrench}
                    title="No upcoming jobs"
                    message="Accepted repair appointments will show up in this section."
                    actionLabel="View appointments"
                    onActionPress={() =>
                      router.push("/inspection/provider-appointments")
                    }
                    compact
                  />
                ) : (
                  upcomingJobs.slice(0, 5).map((job: any) => (
                    <DashboardListRow
                      key={job.id}
                      title={
                        job.date ? moment(job.date).format("ddd, MMM D") : "Date TBD"
                      }
                      subtitle={job.time || "Time TBD"}
                      meta={job.status}
                      onPress={() => router.push("/inspection/provider-appointments")}
                    />
                  ))
                )}
              </DashboardSection>
            ),
          },
          {
            id: "reliability",
            label: "Reliability",
            content: (
              <DashboardSection title="Reliability" icon={Award}>
                {reliabilityLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : (
                  <View className="mx-5 border border-[#00000012] rounded-[16px] bg-[#FAFAFA] px-4 py-4">
                    <View className="flex-row items-end justify-between mb-3">
                      <View>
                        <CustomText className="text-black/45" size={12}>
                          Overall score
                        </CustomText>
                        <CustomText className="font-bold text-black mt-1" size={28}>
                          {reliability?.reliabilityPercent != null
                            ? `${Math.round(reliability.reliabilityPercent)}%`
                            : "—"}
                        </CustomText>
                      </View>
                      <CustomText className="text-black/45" size={12}>
                        {reliability?.jobsCompleted ?? 0} jobs completed
                      </CustomText>
                    </View>
                    <View className="flex-row gap-2">
                      {[
                        {
                          label: "Response",
                          value: reliability?.quoteResponseRate,
                        },
                        {
                          label: "Show rate",
                          value: reliability?.appointmentShowRate,
                        },
                        {
                          label: "On time",
                          value: reliability?.onTimeCompletionRate,
                        },
                      ].map((item) => (
                        <View
                          key={item.label}
                          className="flex-1 bg-white border border-[#00000010] rounded-[12px] px-2.5 py-2.5"
                        >
                          <CustomText className="text-black/40" size={11}>
                            {item.label}
                          </CustomText>
                          <CustomText className="font-semibold text-black mt-1" size={14}>
                            {item.value != null ? `${Math.round(item.value)}%` : "—"}
                          </CustomText>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </DashboardSection>
            ),
          },
        ]}
      />
    </View>
  );
};

export default ContractorDashboard;
