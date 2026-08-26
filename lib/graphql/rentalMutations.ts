import { gql } from "@apollo/client";

export const rentalMutations = {
  uploadRenterDocument: gql`
    mutation UploadRenterDocument(
      $userId: String!
      $documentType: String!
      $base64Document: String!
    ) {
      uploadRenterDocument(
        userId: $userId
        documentType: $documentType
        base64Document: $base64Document
      ) {
        url
        publicId
      }
    }
  `,
  updateRenterProfile: gql`
    mutation UpdateRenterProfile($input: UpdateRenterProfileInput!) {
      updateRenterProfile(input: $input) {
        id
        userId
        employmentStatus
        employerName
        jobTitle
        monthlyIncome
        employmentLengthYears
        currentAddress
        rentalHistories {
          address
          landlordName
          landlordPhone
          lengthOfStay
          reasonOfLeaving
        }
        document_proofOfIdentity {
          url
          publicId
        }
        document_bankStatement {
          url
          publicId
        }
        document_proofOfIncome {
          url
          publicId
        }
      }
    }
  `,
};

export const rentalQueries = {
  myRenterProfile: gql`
    query MyRenterProfile {
      myRenterProfile {
        id
        userId
        employmentStatus
        employerName
        jobTitle
        monthlyIncome
        employmentLengthYears
        currentAddress
        rentalHistories {
          address
          landlordName
          landlordPhone
          lengthOfStay
          reasonOfLeaving
        }
        document_proofOfIdentity {
          url
          publicId
        }
        document_bankStatement {
          url
          publicId
        }
        document_proofOfIncome {
          url
          publicId
        }
      }
    }
  `,
};
