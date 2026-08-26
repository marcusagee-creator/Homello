import client from "@/lib/ApolloClient";
import { rentalMutations, rentalQueries } from "@/lib/graphql/rentalMutations";
import type {
  RenterProfile,
  UpdateRenterProfileInput,
} from "@/lib/graphql/graphql.schema";

export class RentalService {
  async getMyRenterProfile() {
    const result = await client.query<{ myRenterProfile: RenterProfile }>({
      query: rentalQueries.myRenterProfile,
      fetchPolicy: "cache-first",
    });
    return result.data?.myRenterProfile ?? null;
  }

  async updateRenterProfile(input: UpdateRenterProfileInput) {
    const result = await client.mutate<{ updateRenterProfile: RenterProfile }>({
      mutation: rentalMutations.updateRenterProfile,
      variables: { input },
    });
    return result.data?.updateRenterProfile ?? null;
  }
}

export const rentalService = new RentalService();
