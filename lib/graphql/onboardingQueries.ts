import { gql } from "@apollo/client";
import { USER_FRAGMENT } from "@/lib/graphql/fragments";

const PRE_QUALIFICATION_FRAGMENT = gql`
  fragment PreQualificationFields on PreQualificationDetails {
    id
    homeBuyingJourneyStage
    targetPurchaseTimeframe
    targetLocation
    propertyUsage
    propertyType
    budget
    monthlyMortgageBudget
    downPaymentAvailable
    hasRealEstateAgent
    isUsCitizen
    citizenshipStatus
    hasForeclosure
    hasBankruptcy
    coBorrowerStatus
    militaryAffiliation
    firstTimeBuyer
    creditScore
    incomeSources
    annualIncomeBeforeTaxes
    grossAnnualIncome
    accounts {
      type
      balance
    }
    additionalFundsPlanned
    preQualificationStatus {
      status
      note
      updatedAt
    }
  }
`;

export class onboardingQueries {
  static readonly usersQuery = gql`
    query Users {
      users {
        id
        email
        firstName
        lastName
        profileImage {
          url
          publicId
        }
        isActive
      }
    }
  `;

  static readonly userQuery = gql`
    query User($id: String!) {
      user(id: $id) {
        ...UserFields
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly chatUserQuery = gql`
    query ChatUser($id: String!) {
      user(id: $id) {
        id
        firstName
        lastName
        roles
        profileImage {
          url
        }
      }
    }
  `;

  static readonly currentUserQuery = gql`
    query Me($id: String!) {
      me(id: $id) {
        ...UserFields
      }
    }
    ${USER_FRAGMENT}
  `;

  static readonly getEnumQuery = gql`
    query GetEnum($enumName: String!) {
      getEnum(enumName: $enumName) {
        key
        value
      }
    }
  `;

  static readonly userPreQualificationDetailsQuery = gql`
    query UserPreQualificationDetails {
      userPreQualificationDetails {
        ...PreQualificationFields
      }
    }
    ${PRE_QUALIFICATION_FRAGMENT}
  `;

  static readonly updatePreQualificationDetailsMutation = gql`
    mutation UpdatePreQualificationDetails($input: PreQualificationDetailsInput!) {
      updatePreQualificationDetails(input: $input) {
        id
        preQualificationDetails {
          ...PreQualificationFields
        }
      }
    }
    ${PRE_QUALIFICATION_FRAGMENT}
  `;

  static readonly updatePreQualificationStatusMutation = gql`
    mutation UpdatePreQualificationStatus($userId: String!, $status: VerificationStatus!, $note: String) {
      updatePreQualificationStatus(userId: $userId, status: $status, note: $note) {
        id
        preQualificationDetails {
          id
          preQualificationStatus {
            status
            note
            updatedAt
          }
        }
      }
    }
  `;

  static readonly addUpdateUserAddressMutation = gql`
    mutation AddUpdateUserAddress($input: AddressInput!) {
      addUpdateUserAddress(input: $input) {
        id
        address {
          streetAddress
          city
          state
          zipCode
        }
      }
    }
  `;
}

export const usersQuery = onboardingQueries.usersQuery;
export const userQuery = onboardingQueries.userQuery;
export const chatUserQuery = onboardingQueries.chatUserQuery;
export const currentUserQuery = onboardingQueries.currentUserQuery;
export const getEnumQuery = onboardingQueries.getEnumQuery;
export const userPreQualificationDetailsQuery =
  onboardingQueries.userPreQualificationDetailsQuery;
export const updatePreQualificationDetailsMutation =
  onboardingQueries.updatePreQualificationDetailsMutation;
export const updatePreQualificationStatusMutation =
  onboardingQueries.updatePreQualificationStatusMutation;
export const addUpdateUserAddressMutation =
  onboardingQueries.addUpdateUserAddressMutation;
