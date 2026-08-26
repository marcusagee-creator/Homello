import React, { useMemo } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { CalendarDays, ClipboardList, FileText } from "lucide-react-native";
import type { User as AppUser } from "@/lib/graphql/graphql.schema";
import { VerificationStatus } from "@/lib/graphql/graphql.schema";
import { inspectionService } from "@/lib/services/inspectionService";
import DashboardHeader from "../components/DashboardHeader";
import DashboardSection from "../components/DashboardSection";
import DashboardListRow from "../components/DashboardListRow";
import DashboardEmptyState from "../components/DashboardEmptyState";
import StatusBanner from "../components/StatusBanner";
import StatStrip from "../components/StatStrip";
import DashboardHorizontalTabs from "../components/DashboardHorizontalTabs";

type InspectorDashboardProps = {
  user: AppUser;
};

const InspectorDashboard = ({ user }: InspectorDashboardProps) => {
  const professionalStatus =
    user.userDetails?.professionalDetails?.[0]?.professionalStatus?.status;
  const isApproved = professionalStatus === VerificationStatus.Approved;

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ["myInspectorAppointments", "dashboard"],
    queryFn: () => inspectionService.myInspectorAppointments(),
  });

  const pending = useMemo(
    () =>
      appointments.filter((a: any) => a.appointmentStatus === "Requested"),
    [appointments],
  );

  const upcoming = useMemo(
    () =>
      appointments.filter(
        (a: any) =>
          a.appointmentStatus === "Confirmed" ||
          a.appointmentStatus === "OnTheWay",
      ),
    [appointments],
  );

  const reportsDue = useMemo(
    () =>
      appointments.filter(
        (a: any) => a.appointmentStatus === "Completed" && !a.reportUploaded,
      ),
    [appointments],
  );

  const completed = useMemo(
    () =>
      appointments.filter(
        (a: any) =>
          a.appointmentStatus === "Completed" || a.reportUploaded === true,
      ),
    [appointments],
  );

  const openReport = (item: any) => {
    router.push({
      pathname: "/inspection/report",
      params: {
        id: item.propertyId,
        inspectionId: item.id,
        propertyId: item.propertyId,
      },
    });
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
          message={`Status: ${professionalStatus || "Pending"}. Appointment queues unlock after verification.`}
          actionLabel="Continue verification"
          onActionPress={() => router.navigate("/professional-account/details")}
        />
      ) : null}

      <StatStrip
        items={[
          { label: "New Opps", value: pending.length },
          { label: "Scheduled", value: upcoming.length },
          { label: "Reports", value: reportsDue.length },
          { label: "Completed", value: completed.length },
        ]}
      />

      <DashboardHorizontalTabs
        defaultTabId="requests"
        tabs={[
          {
            id: "requests",
            label: "Requests",
            badge: pending.length,
            content: (
              <DashboardSection
                title="Pending requests"
                icon={ClipboardList}
                count={pending.length}
                seeAllLabel="See all"
                onSeeAll={() => router.push("/inspection/provider-appointments")}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : pending.length === 0 ? (
                  <DashboardEmptyState
                    icon={ClipboardList}
                    title="No pending requests"
                    message="New inspection requests waiting for your response will appear here."
                    actionLabel="View appointments"
                    onActionPress={() =>
                      router.push("/inspection/provider-appointments")
                    }
                    compact
                  />
                ) : (
                  pending.slice(0, 5).map((item: any) => (
                    <DashboardListRow
                      key={item.id}
                      title={
                        item.date
                          ? moment(item.date).format("ddd, MMM D")
                          : "Date TBD"
                      }
                      subtitle={item.time || "Time TBD"}
                      meta="Requested"
                      onPress={() => router.push("/inspection/provider-appointments")}
                    />
                  ))
                )}
              </DashboardSection>
            ),
          },
          {
            id: "schedule",
            label: "Schedule",
            badge: upcoming.length,
            content: (
              <DashboardSection
                title="Upcoming"
                icon={CalendarDays}
                count={upcoming.length}
                seeAllLabel="See all"
                onSeeAll={() => router.push("/inspection/provider-appointments")}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : upcoming.length === 0 ? (
                  <DashboardEmptyState
                    icon={CalendarDays}
                    title="No upcoming inspections"
                    message="Confirmed inspections will show in this schedule."
                    actionLabel="View appointments"
                    onActionPress={() =>
                      router.push("/inspection/provider-appointments")
                    }
                    compact
                  />
                ) : (
                  upcoming.slice(0, 5).map((item: any) => (
                    <DashboardListRow
                      key={item.id}
                      title={
                        item.date
                          ? moment(item.date).format("ddd, MMM D")
                          : "Date TBD"
                      }
                      subtitle={item.time || "Time TBD"}
                      meta={item.appointmentStatus}
                      onPress={() => router.push("/inspection/provider-appointments")}
                    />
                  ))
                )}
              </DashboardSection>
            ),
          },
          {
            id: "reports",
            label: "Reports",
            badge: reportsDue.length,
            content: (
              <DashboardSection
                title="Reports to complete"
                icon={FileText}
                count={reportsDue.length}
                seeAllLabel="See all"
                onSeeAll={() => router.push("/inspection/provider-appointments")}
              >
                {isLoading ? (
                  <ActivityIndicator color="#000" className="my-4" />
                ) : reportsDue.length === 0 ? (
                  <DashboardEmptyState
                    icon={FileText}
                    title="No reports waiting"
                    message="After you complete an inspection, unfinished reports will land here."
                    compact
                  />
                ) : (
                  reportsDue.slice(0, 5).map((item: any) => (
                    <DashboardListRow
                      key={item.id}
                      title="Inspection report due"
                      subtitle={
                        item.date
                          ? moment(item.date).format("MMM D")
                          : "Completed inspection"
                      }
                      meta="Needs report"
                      onPress={() => openReport(item)}
                    />
                  ))
                )}
              </DashboardSection>
            ),
          },
        ]}
      />
    </View>
  );
};

export default InspectorDashboard;
