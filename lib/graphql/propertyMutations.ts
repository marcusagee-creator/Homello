import { gql } from "@apollo/client";

export class propertyMutations {
  static readonly createProperty = gql`
    mutation CreateProperty($input: CreatePropertyInput!) {
      createProperty(input: $input) {
        id
      }
    }
  `;

  static readonly uploadPropertyImages = gql`
    mutation UploadPropertyImages($propertyId: String!, $images: [String!]!) {
      uploadPropertyImages(propertyId: $propertyId, images: $images) {
        id
        photos
      }
    }
  `;
}

export const createPropertyMutation = propertyMutations.createProperty;
export const uploadPropertyImagesMutation = propertyMutations.uploadPropertyImages;
