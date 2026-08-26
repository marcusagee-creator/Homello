import client from "@/lib/ApolloClient";
import { tourMutations, tourQueries } from "@/lib/graphql/tourQueries";
import type {
  ScheduleTourInput,
  Tour,
} from "@/lib/graphql/graphql.schema";

export class TourService {
  async scheduleTour(input: ScheduleTourInput) {
    const result = await client.mutate<{ scheduleTour: Tour }>({
      mutation: tourMutations.scheduleTour,
      variables: { input },
    });
    return result.data?.scheduleTour ?? null;
  }

  async getMyScheduledTours() {
    const result = await client.query<{ myScheduledTours: Tour[] }>({
      query: tourQueries.myScheduledTours,
      fetchPolicy: "network-only",
    });
    return result.data?.myScheduledTours ?? [];
  }

  async getPropertyTours(propertyId: string) {
    const result = await client.query<{ propertyTours: Tour[] }>({
      query: tourQueries.propertyTours,
      variables: { propertyId },
      fetchPolicy: "network-only",
    });
    return result.data?.propertyTours ?? [];
  }
}

export const tourService = new TourService();
