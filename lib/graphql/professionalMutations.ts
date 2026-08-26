import { gql } from "@apollo/client";

export const PROFESSIONAL_DETAILS_FRAGMENT = gql`
  fragment ProfessionalDetailsFields on ProfessionalDetails {
    professionalType
    businessName
    brokerageOrCompany
    specialties
    yearsOfExperience
    licenses {
      type
      state
      licenseNumber
      expiration
      licenseStatus
      note
    }
    realEstateLicenseIds {
      type
      state
      licenseNumber
      expiration
      licenseStatus
      note
    }
    mlsIds {
      type
      state
      licenseNumber
      expiration
      licenseStatus
      note
    }
    serviceAreaLocation {
      placeId
      address
      city
      state
      lat
      lng
    }
    supportingDocuments {
      url
      publicId
      type
      licenseNumber
      uploadedAt
    }
    submittedAt
    resubmissionRequested
    professionalStatus {
      status
      note
      updatedAt
    }
  }
`;

export const USER_DETAILS_PROFESSIONAL_FRAGMENT = gql`
  fragment UserDetailsProfessionalFields on UserDetails {
    id
    professionalDetails {
      ...ProfessionalDetailsFields
    }
  }
  ${PROFESSIONAL_DETAILS_FRAGMENT}
`;

export class ProfessionalMutations {
  static readonly updateProfessionalDetailsMutation = gql`
    mutation UpdateProfessionalDetails($input: ProfessionalDetailsInput!) {
      updateProfessionalDetails(input: $input) {
        ...UserDetailsProfessionalFields
      }
    }
    ${USER_DETAILS_PROFESSIONAL_FRAGMENT}
  `;

  static readonly submitProfessionalApplicationMutation = gql`
    mutation SubmitProfessionalApplication($input: ProfessionalDetailsInput!) {
      submitProfessionalApplication(input: $input) {
        ...UserDetailsProfessionalFields
      }
    }
    ${USER_DETAILS_PROFESSIONAL_FRAGMENT}
  `;

  static readonly addProfessionalDocumentMutation = gql`
    mutation AddProfessionalDocument($input: ProfessionalDocumentInput!) {
      addProfessionalDocument(input: $input) {
        ...UserDetailsProfessionalFields
      }
    }
    ${USER_DETAILS_PROFESSIONAL_FRAGMENT}
  `;

  static readonly removeProfessionalDocumentMutation = gql`
    mutation RemoveProfessionalDocument($publicId: String!) {
      removeProfessionalDocument(publicId: $publicId) {
        ...UserDetailsProfessionalFields
      }
    }
    ${USER_DETAILS_PROFESSIONAL_FRAGMENT}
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

  static readonly updateProfessionalStatusMutation = gql`
    mutation UpdateProfessionalStatus($userId: String!, $status: VerificationStatus!, $note: String) {
      updateProfessionalStatus(userId: $userId, status: $status, note: $note) {
        id
        professionalDetails {
          ...ProfessionalDetailsFields
        }
      }
    }
    ${PROFESSIONAL_DETAILS_FRAGMENT}
  `;
}

export class ProfessionalQueries {
  static readonly userProfessionalDetailsQuery = gql`
    query UserProfessionalDetails {
      userProfessionalDetails {
        ...ProfessionalDetailsFields
      }
    }
    ${PROFESSIONAL_DETAILS_FRAGMENT}
  `;

  static readonly professionalsQuery = gql`
    query Professionals($filter: ProfessionalsFilterInput!) {
      professionals(filter: $filter) {
        data {
          id
          firstName
          lastName
          profileImage {
            url
            publicId
          }
          userDetails {
            id
            address {
              city
              state
            }
            professionalDetails {
              ...ProfessionalDetailsFields
            }
          }
        }
        total
        page
        limit
      }
    }
    ${PROFESSIONAL_DETAILS_FRAGMENT}
  `;
}

export const updateProfessionalDetailsMutation = ProfessionalMutations.updateProfessionalDetailsMutation;
export const submitProfessionalApplicationMutation =
  ProfessionalMutations.submitProfessionalApplicationMutation;
export const addProfessionalDocumentMutation =
  ProfessionalMutations.addProfessionalDocumentMutation;
export const removeProfessionalDocumentMutation =
  ProfessionalMutations.removeProfessionalDocumentMutation;
export const updatePreQualificationStatusMutation = ProfessionalMutations.updatePreQualificationStatusMutation;
export const updateProfessionalStatusMutation = ProfessionalMutations.updateProfessionalStatusMutation;
export const userProfessionalDetailsQuery = ProfessionalQueries.userProfessionalDetailsQuery;
export const professionalsQuery = ProfessionalQueries.professionalsQuery;
