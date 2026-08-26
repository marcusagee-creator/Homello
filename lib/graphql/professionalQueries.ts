import { gql } from "@apollo/client";

export const PROFESSIONAL_FRAGMENT = gql`
  fragment ProfessionalFields on User {
    id
    firstName
    lastName
    email
    phone
    profileImage {
      url
      publicId
    }
    roles
    isActive
    preferences {
      preferredLocations {
        placeId
        address
        city
        state
        streetNumber
        route
        lat
        lng
      }
    }
    userDetails {
      id
      bio
      address {
        streetAddress
        city
        state
        zipCode
      }
      professionalDetails {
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
        }
        mlsIds {
          type
          state
          licenseNumber
          expiration
          licenseStatus
        }
        serviceAreaLocation {
          placeId
          address
          city
          state
          lat
          lng
        }
        professionalStatus {
          status
          note
          updatedAt
        }
      }
    }
    createdAt
    updatedAt
  }
`;

export class ProfessionalQueries {
  static readonly professionalsQuery = gql`
    query Professionals($filter: ProfessionalsFilterInput!) {
      professionals(filter: $filter) {
        data {
          ...ProfessionalFields
        }
        total
        page
        limit
      }
    }
    ${PROFESSIONAL_FRAGMENT}
  `;

  static readonly publicUserQuery = gql`
    query PublicUser($id: String!) {
      user(id: $id) {
        ...ProfessionalFields
      }
    }
    ${PROFESSIONAL_FRAGMENT}
  `;
}

export const professionalsQuery = ProfessionalQueries.professionalsQuery;
export const publicUserQuery = ProfessionalQueries.publicUserQuery;