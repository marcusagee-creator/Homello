import { gql } from "@apollo/client";

export const tourMutations = {
  scheduleTour: gql`
    mutation ScheduleTour($input: ScheduleTourInput!) {
      scheduleTour(input: $input) {
        id
        requesterId
        propertyId
        date
        time
        note
        status
        createdAt
        updatedAt
      }
    }
  `,
};

export const tourQueries = {
  myScheduledTours: gql`
    query MyScheduledTours {
      myScheduledTours {
        id
        requesterId
        propertyId
        date
        time
        note
        status
        createdAt
        updatedAt
      }
    }
  `,
  propertyTours: gql`
    query PropertyTours($propertyId: String!) {
      propertyTours(propertyId: $propertyId) {
        id
        requesterId
        propertyId
        date
        time
        note
        status
        createdAt
        updatedAt
      }
    }
  `,
};
