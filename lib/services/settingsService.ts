import client from "@/lib/ApolloClient";
import { SettingsMutations, SettingsQueries } from "@/lib/graphql/settingsMutations";
import { UserDetails, PaymentMethodInput, PaymentMethod } from "../graphql/graphql.schema";

export type SettingsServiceResponse<T> = {
  success: boolean;
  data: T | null;
};

export class SettingsService {
  async addPaymentMethod(input: PaymentMethodInput): Promise<SettingsServiceResponse<UserDetails>> {
    try {
      const result = await client.mutate<{ addPaymentMethod: UserDetails }>({
        mutation: SettingsMutations.addPaymentMethodMutation,
        variables: { input },
      });

      const data = result.data?.addPaymentMethod ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to add payment method:", error);
      return { success: false, data: null };
    }
  }

  async removePaymentMethod(name: string): Promise<SettingsServiceResponse<UserDetails>> {
    try {
      const result = await client.mutate<{ removePaymentMethod: UserDetails }>({
        mutation: SettingsMutations.removePaymentMethodMutation,
        variables: { name },
      });

      const data = result.data?.removePaymentMethod ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to remove payment method:", error);
      return { success: false, data: null };
    }
  }

  async updateNotificationPreferences(preferences: string[]): Promise<SettingsServiceResponse<UserDetails>> {
    try {
      const result = await client.mutate<{ updateNotificationPreferences: UserDetails }>({
        mutation: SettingsMutations.updateNotificationPreferencesMutation,
        variables: { preferences },
      });

      const data = result.data?.updateNotificationPreferences ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to update notification preferences:", error);
      return { success: false, data: null };
    }
  }

  async getUserPaymentMethods(): Promise<SettingsServiceResponse<PaymentMethod[]>> {
    try {
      const result = await client.query<{ userPaymentMethods: PaymentMethod[] }>({
        query: SettingsQueries.userPaymentMethodsQuery,
        fetchPolicy: "network-only",
      });

      const data = result.data?.userPaymentMethods ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to fetch payment methods:", error);
      return { success: false, data: null };
    }
  }
}

export const settingsService = new SettingsService();
