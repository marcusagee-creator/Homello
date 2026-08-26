
import { gql } from "@apollo/client";

export class furniturePreviewQueries {
  static readonly getMyFurniturePreviews = gql`
    query GetMyFurniturePreviews {
      getMyFurniturePreviews {
        id
        propertyId
        originalFurnitureUrl
        processedFurnitureUrl
        transformationData {
          x
          y
          scale
          rotation
        }
        createdAt
        updatedAt
      }
    }
  `;

  static readonly getFurniturePreviews = gql`
    query GetFurniturePreviews($propertyId: String!) {
      getFurniturePreviews(propertyId: $propertyId) {
        id
        propertyId
        originalFurnitureUrl
        processedFurnitureUrl
        transformationData {
          x
          y
          scale
          rotation
        }
        createdAt
        updatedAt
      }
    }
  `;

  static readonly saveFurniturePreview = gql`
    mutation SaveFurniturePreview($input: CreateFurniturePreviewInput!) {
      saveFurniturePreview(input: $input) {
        id
        propertyId
        originalFurnitureUrl
        processedFurnitureUrl
        transformationData {
          x
          y
          scale
          rotation
        }
        createdAt
        updatedAt
      }
    }
  `;

  static readonly deleteFurniturePreview = gql`
    mutation DeleteFurniturePreview($id: String!) {
      deleteFurniturePreview(id: $id)
    }
  `;

  static readonly autoCropFurniture = gql`
    mutation AutoCropFurniture($imageBase64: String!) {
      autoCropFurniture(imageBase64: $imageBase64) {
        success
        croppedImageBase64
        error
      }
    }
  `;
}

export const getMyFurniturePreviewsQuery = furniturePreviewQueries.getMyFurniturePreviews;
export const getFurniturePreviewsQuery = furniturePreviewQueries.getFurniturePreviews;
export const saveFurniturePreviewMutation = furniturePreviewQueries.saveFurniturePreview;
export const deleteFurniturePreviewMutation = furniturePreviewQueries.deleteFurniturePreview;
export const autoCropFurnitureMutation = furniturePreviewQueries.autoCropFurniture;
