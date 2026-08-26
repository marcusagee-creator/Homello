import client from "@/lib/ApolloClient";
import { professionalsQuery } from "@/lib/graphql/professionalMutations";
import { ProfessionalsFilterInput, PaginatedProfessionals } from "../graphql/graphql.new.schema";

export class ProfessionalService {
  async getProfessionals(filter: ProfessionalsFilterInput): Promise<{ success: boolean; data: PaginatedProfessionals | null }> {
    try {
      const result = await client.query<{ professionals: PaginatedProfessionals }>({
        query: professionalsQuery,
        variables: { filter },
        fetchPolicy: "network-only",
      });

      const data = result.data?.professionals ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to fetch professionals:", error);
      return { success: false, data: null };
    }
  }
}

export const professionalService = new ProfessionalService();
