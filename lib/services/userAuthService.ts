import { onboardingQueries } from "@/lib/graphql/onboardingQueries";
import { updateUserMutation } from "../graphql/onboardingMutations";
import client from "@/lib/ApolloClient";
import { UserDetails, UpdateUserInput, User, ProfileImage } from "../graphql/graphql.schema";

export type UserProfileImage = ProfileImage;

export type UserPreferencesDto = {
  minPrice?: number | null;
  maxPrice?: number | null;
  propertyType?: (string | null)[] | null;
  customPropertyType?: string | null;
};

export type UserDetailsDto = UserDetails;

export type UserDto = User;

export type UserServiceResponse = {
  success: boolean;
  data: UserDto | null;
  error?: string | any | null;
};

type UserQueryResponse = {
  me?: UserDto | null;
  user?: UserDto | null;
  error?: string | any | null;
};

export class UserAuthService {
  async getCurrentUser(userId?: string): Promise<UserServiceResponse> {
    try {
      if (!userId) return { success: false, data: null };

      const result = await client.query<UserQueryResponse>({
        query: onboardingQueries.currentUserQuery,
        variables: { id: userId },
        fetchPolicy: "cache-first",
      });

      const data: UserDto | null = result.data?.me ?? null;

  
      return { success: !!data, data };
    } catch (error: any) {
      console.log(error, "error");
      return { success: false, data: null, error: error };
    }
  }

  async updateUser(userId: string, input: UpdateUserInput): Promise<UserServiceResponse> {
    try {
      const result = await client.mutate<{ updateUser: UserDto }>({
        mutation: updateUserMutation,
        variables: { userId, input },
      });

      const data = result.data?.updateUser ?? null;
      return { success: !!data, data };
    } catch (error) {
      console.log("Failed to update user:", error);
      return { success: false, data: null };
    }
  }

  async getUser(userId?: string): Promise<UserServiceResponse> {
    try {
      if (!userId) return { success: false, data: null };

      const result = await client.query<UserQueryResponse>({
        query: onboardingQueries.userQuery,
        variables: { id: userId },
        fetchPolicy: "cache-first",
      });

      const data: UserDto | null = result.data?.user ?? null;

      return { success: !!data, data };
    } catch (error) {
      return { success: false, data: null };
    }
  }

}

export const userAuthService = new UserAuthService();
