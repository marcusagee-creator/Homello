import { gql } from "@apollo/client";

export class propertyQueries {
  static readonly propertiesQuery = gql`
    query Properties($filters: PropertyFilters) {
      properties(filters: $filters) {
        data {
          id
          title
          propertyType
          price
          address {
            streetAddress
            city
            state
            zipCode
            coordinates {
              lat
              lng
            }
          }
          livingArea
          noOfBedrooms
          noOfFullBathRooms
          noOf12BathRooms
          photos
          isActive
          createdBy
          isMls
        }
        total
        page
        totalPages
        hasMore
      }
    }
  `;

  static readonly propertiesCountQuery = gql`
    query PropertiesCount($filters: PropertyFilters) {
      propertiesCount(filters: $filters)
    }
  `;

  static readonly mapPropertiesQuery = gql`
    query GetMapMarkers($filters: PropertyFilters!) {
      mapProperties(filters: $filters) {
        id
        title
        price
        address {
          streetAddress
          city
          state
          zipCode
          coordinates {
            lat
            lng
          }
        }
        photos
        propertyType
        livingArea
        noOfBedrooms
        noOfFullBathRooms
        noOf12BathRooms
        isMls
      }
    }
  `;

  static readonly myPropertiesQuery = gql`
    query MyProperties {
      myProperties {
        id
        title
        price
        address {
          streetAddress
          city
          state
          zipCode
          coordinates {
            lat
            lng
          }
        }
        livingArea
        noOfBedrooms
        noOfFullBathRooms
        photos
        isActive
      }
    }
  `;

  static readonly userPropertiesQuery = gql`
    query UserProperties($userId: String!) {
      userProperties(userId: $userId) {
        id
        title
        price
        address {
          streetAddress
          city
          state
          zipCode
          coordinates {
            lat
            lng
          }
        }
        livingArea
        noOfBedrooms
        noOfFullBathRooms
        photos
        isActive
      }
    }
  `;

  static readonly propertyQuery = gql`
    query Property($id: String!, $isMls: Boolean) {
      property(id: $id, isMls: $isMls) {
        id
        title
        description
        price
        yearBuilt
        address {
          streetAddress
          city
          state
          zipCode
          coordinates {
            lat
            lng
          }
        }
        livingArea
        noOfBedrooms
        noOfFullBathRooms
        noOf12BathRooms
        propertyType
        propertySubType
        photos
        isActive
        standardStatus
        listingContractDate
        closeDate
        createdBy
        createdAt
        updatedAt
        isMls
        activeContractId
        listAgentName
        listAgentEmail
        listAgentPhone
        daysOnMarket
        parkingFeatures
        patioAndPorchFeatures
        fireplacesTotal
        heating
        cooling
        appliances
        roomsTotal
        basement
        lotSizeAcres
        lotSizeSource
        constructionMaterials
        taxAnnualAmount
        view
        garageSpaces
        stories
      }
    }
  `;

  static readonly chatPropertyQuery = gql`
    query ChatProperty($id: String!, $isMls: Boolean) {
      property(id: $id, isMls: $isMls) {
        id
        title
        photos
      }
    }
  `;

  static readonly bookmarkedPropertiesQuery = gql`
    query BookmarkedProperties {
      bookmarkedProperties {
        id
        title
        propertyType
        price
        address {
          streetAddress
          city
          state
          zipCode
          coordinates {
            lat
            lng
          }
        }
        livingArea
        noOfBedrooms
        noOfFullBathRooms
        photos
        isActive
        createdBy
        isMls
      }
    }
  `;
  static readonly togglePropertyBookmarkMutation = gql`
    mutation TogglePropertyBookmark($propertyId: String!) {
      togglePropertyBookmark(propertyId: $propertyId) {
        id
        userDetails {
          id
          bookmarkedProperties
        }
      }
    }
  `;
}

export const propertiesQuery = propertyQueries.propertiesQuery;
export const propertiesCountQuery = propertyQueries.propertiesCountQuery;
export const mapPropertiesQuery = propertyQueries.mapPropertiesQuery;
export const propertyQuery = propertyQueries.propertyQuery;
export const chatPropertyQuery = propertyQueries.chatPropertyQuery;
export const myPropertiesQuery = propertyQueries.myPropertiesQuery;
export const userPropertiesQuery = propertyQueries.userPropertiesQuery;
export const bookmarkedPropertiesQuery = propertyQueries.bookmarkedPropertiesQuery;
export const togglePropertyBookmarkMutation = propertyQueries.togglePropertyBookmarkMutation;
