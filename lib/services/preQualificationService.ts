import client from "@/lib/ApolloClient";
import { onboardingQueries } from "@/lib/graphql/onboardingQueries";
import { AddressInput, PreQualificationDetails, PreQualificationDetailsInput, UserDetails, VerificationStatus } from "../graphql/graphql.schema";

export class PreQualificationService {
  async getUserPreQualificationDetails(): Promise<{ success: boolean; data: PreQualificationDetails | null }> {
    try {
      const result = await client.query<{ userPreQualificationDetails: PreQualificationDetails }>({
        query: onboardingQueries.userPreQualificationDetailsQuery,
        fetchPolicy: "network-only",
      });

      const data = result.data?.userPreQualificationDetails ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to fetch pre-qualification details:", error);
      return { success: false, data: null };
    }
  }

  async updatePreQualificationDetails(input: PreQualificationDetailsInput): Promise<{ success: boolean; data: UserDetails | null }> {
    try {
      const result = await client.mutate<{ updatePreQualificationDetails: UserDetails }>({
        mutation: onboardingQueries.updatePreQualificationDetailsMutation,
        variables: { input },
      });

      const data = result.data?.updatePreQualificationDetails ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to update pre-qualification details:", error);
      return { success: false, data: null };
    }
  }

  async addUpdateUserAddress(input: AddressInput): Promise<{ success: boolean; data: UserDetails | null }> {
    try {
      const result = await client.mutate<{ addUpdateUserAddress: UserDetails }>({
        mutation: onboardingQueries.addUpdateUserAddressMutation,
        variables: { input },
      });

      const data = result.data?.addUpdateUserAddress ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to add/update user address:", JSON.stringify(error));
      return { success: false, data: null };
    }
  }

  async updatePreQualificationStatus(userId: string, status: VerificationStatus, note?: string): Promise<{ success: boolean; data: UserDetails | null }> {
    try {
      const result = await client.mutate<{ updatePreQualificationStatus: UserDetails }>({
        mutation: onboardingQueries.updatePreQualificationStatusMutation,
        variables: { userId, status, note },
      });

      const data = result.data?.updatePreQualificationStatus ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to update pre-qualification status:", error);
      return { success: false, data: null };
    }
  }
}

export const preQualificationService = new PreQualificationService();
