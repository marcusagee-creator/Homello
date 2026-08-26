import { gql } from "@apollo/client";

export const USER_FRAGMENT = gql`
  fragment UserFields on User {
    id
    email
    firstName
    lastName
    phone
    isOnBoardingComplete
    isActive
    isAccountDeactivated
    hasPassword
    roles
    profileImage {
      url
      publicId
    }
    preferences {
      minPrice
      maxPrice
      propertyType
      customPropertyType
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
      isEmailVerified
      isPhoneVerified
      bio
      bookmarkedProperties
      notificationPreferences
      socialMediaProfiles {
        platform
        url
      }
      paymentMethods {
        name
        cardNumber
        expiryDate
        CVV
        cardType
        zipCode
      }
      address {
        streetAddress
        city
        state
        zipCode
      }
      favoritePlaces {
        id
        name
        address
        category
        coordinates {
          lat
          lng
        }
      }
      preQualificationDetails {
        id
        preQualificationStatus {
          status
          note
          updatedAt
        }
      }
      identityStatus {
        status
        note
        updatedAt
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
      createdAt
      updatedAt
    }
    createdAt
    updatedAt
  }
`;

export const USER_DETAILS_FRAGMENT = gql`
  fragment UserDetailsFields on UserDetails {
    id
    isEmailVerified
    isPhoneVerified
    bio
    notificationPreferences
    socialMediaProfiles {
      platform
      url
    }
    address {
      streetAddress
      city
      state
      zipCode
    }
    paymentMethods {
      name
      cardNumber
      expiryDate
      CVV
      cardType
      zipCode
    }
    favoritePlaces {
      id
      name
      address
      category
      coordinates {
        lat
        lng
      }
    }
    bookmarkedProperties
    createdAt
    updatedAt
  }
`;
