import { gql } from "@apollo/client";
import { USER_DETAILS_FRAGMENT } from "@/lib/graphql/fragments";

export { USER_DETAILS_FRAGMENT };

export class SettingsMutations {
  static readonly addPaymentMethodMutation = gql`
    mutation AddPaymentMethod($input: PaymentMethodInput!) {
      addPaymentMethod(input: $input) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  static readonly removePaymentMethodMutation = gql`
    mutation RemovePaymentMethod($name: String!) {
      removePaymentMethod(name: $name) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  static readonly updatePaymentMethodMutation = gql`
    mutation UpdatePaymentMethod($name: String!, $input: PaymentMethodInput!) {
      updatePaymentMethod(name: $name, input: $input) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;

  static readonly updateNotificationPreferencesMutation = gql`
    mutation UpdateNotificationPreferences($preferences: [String]!) {
      updateNotificationPreferences(preferences: $preferences) {
        ...UserDetailsFields
      }
    }
    ${USER_DETAILS_FRAGMENT}
  `;
}

export class SettingsQueries {
  static readonly userPaymentMethodsQuery = gql`
    query UserPaymentMethods {
      userPaymentMethods {
        name
        cardNumber
        expiryDate
        CVV
        cardType
        zipCode
      }
    }
  `;
}

export const settingsMutations = new SettingsMutations();
export const settingsQueries = new SettingsQueries();

export const addPaymentMethodMutation = SettingsMutations.addPaymentMethodMutation;
export const removePaymentMethodMutation = SettingsMutations.removePaymentMethodMutation;
export const updatePaymentMethodMutation = SettingsMutations.updatePaymentMethodMutation;
export const updateNotificationPreferencesMutation = SettingsMutations.updateNotificationPreferencesMutation;

export const userPaymentMethodsQuery = SettingsQueries.userPaymentMethodsQuery;
