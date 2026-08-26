import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { router } from "expo-router";
import RentalApplicationScaffold from "./RentalApplicationScaffold";
import CustomText from "@/components/text/CustomText";
import { useRentalApplicationStore } from "@/store/useRentalApplicationStore";
import { toast } from "@/utils/toast";
import { useAuthStore } from "@/store/useAuthStore";
import client from "@/lib/ApolloClient";
import { rentalMutations } from "@/lib/graphql/rentalMutations";
import { toBase64 } from "@/utils/image";

export default function ReviewStep() {
  const state = useRentalApplicationStore();
  const { propertyId, reset } = state;
  const [isSubmitting, setIsSubmitting] = useState(false);


  const uploadFile = async (uri: string, name: string, documentType: string) => {
    const userId = await useAuthStore.getState().user?.id;
    if (!userId) {
      throw new Error("User not authenticated");
    }

    const base64Document = await toBase64(uri)

    const result: any = await client.mutate({
      mutation: rentalMutations.uploadRenterDocument,
      variables: {
        userId,
        documentType,
        base64Document: base64Document,
      },
    });

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }
    return result.data.uploadRenterDocument; // { url, publicId }
  };

  const handleSubmit = async () => {
    if (!propertyId) {
      toast.error("Property information missing");
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Upload documents
      const idDoc = state.idFrontPage
        ? await uploadFile(
          state.idFrontPage.uri,
          state.idFrontPage.name || "id.jpg",
          "proofOfIdentity",
        )
        : null;
      const bankDoc = state.bankStatement
        ? await uploadFile(
          state.bankStatement.uri,
          state.bankStatement.name || "bank.jpg",
          "bankStatement",
        )
        : null;
      const incomeDoc = state.proofOfIncome
        ? await uploadFile(
          state.proofOfIncome.uri,
          state.proofOfIncome.name || "income.jpg",
          "proofOfIncome",
        )
        : null;

      // 2. Update Renter Profile using Apollo
      await client.mutate({
        mutation: rentalMutations.updateRenterProfile,
        variables: {
          input: {
            employmentStatus: state.employmentStatus || "",
            employerName: state.employerName,
            jobTitle: state.jobTitle,
            monthlyIncome: parseFloat(state.monthlyIncome) || 0,
            employmentLengthYears: parseFloat(state.employmentLength) || 0,
            currentAddress: state.currentAddress,
            rentalHistories: [
              {
                address: state.currentAddress,
                landlordName: state.landlordName,
                landlordPhone: state.landlordPhone,
                lengthOfStay: state.lengthOfStay,
                reasonOfLeaving: state.reasonForLeaving,
              },
              ...state.previousAddresses.map((a) => ({
                address: a.address,
                landlordName: a.landlordName,
                landlordPhone: a.landlordPhone,
                lengthOfStay: a.lengthOfStay,
                reasonOfLeaving: a.reasonOfLeaving,
              })),
            ],
            document_proofOfIdentity: idDoc
              ? { url: idDoc.url, publicId: idDoc.publicId }
              : null,
            document_bankStatement: bankDoc
              ? { url: bankDoc.url, publicId: bankDoc.publicId }
              : null,
            document_proofOfIncome: incomeDoc
              ? { url: incomeDoc.url, publicId: incomeDoc.publicId }
              : null,
          },
        },
      });

      toast.success("Profile saved. Rental applications are currently unavailable.");
      reset();
      router.replace("/(tabs)");
    } catch (error: any) {
      console.log(error);
      toast.error(error.message || "Failed to save application profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RentalApplicationScaffold
      onNext={handleSubmit}
      nextLabel="Submit Application"
      nextLoading={isSubmitting}
      showSaveLater={false}
    >
      <ScrollView className="mb-10" showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          <Section title="Personal Information">
            <InfoRow
              label="Name"
              value={`${state.firstName} ${state.lastName}`}
            />
            <InfoRow label="Phone" value={state.phone} />
            <InfoRow label="Email" value={state.email} />
            <InfoRow label="DOB" value={state.dob} />
          </Section>

          <Section title="Employment & Income">
            <InfoRow label="Status" value={state.employmentStatus || "—"} />
            {state.employmentStatus === "Self employed" ? (
              <>
                <InfoRow label="Business" value={state.businessName} />
                <InfoRow label="Income" value={`$${state.annualIncome}/yr`} />
              </>
            ) : (
              <>
                <InfoRow label="Employer" value={state.employerName} />
                <InfoRow label="Job Title" value={state.jobTitle} />
                <InfoRow label="Income" value={`$${parseInt(state.monthlyIncome || "0").toLocaleString()}/mo`} />
              </>
            )}
          </Section>

          <Section title="Rental History">
            <InfoRow label="Current Address" value={state.currentAddress} />
            <InfoRow label="Landlord" value={state.landlordName} />
          </Section>

          <Section title="Occupants">
            <InfoRow label="Occupants" value={state.numberOfOccupants} />
            <InfoRow label="Has Pet" value={state.hasPet ? "Yes" : "No"} />
          </Section>
        </View>
      </ScrollView>
    </RentalApplicationScaffold>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="gap-3">
      <CustomText className="font-bold text-black" size={18}>
        {title}
      </CustomText>
      <View className="bg-gray-50 p-4 rounded-2xl gap-2">{children}</View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between">
      <CustomText className="text-black/60">{label}</CustomText>
      <CustomText className="text-black font-medium">{value || "—"}</CustomText>
    </View>
  );
}
