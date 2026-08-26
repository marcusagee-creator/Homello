import { ApolloClient, InMemoryCache, HttpLink, ApolloLink } from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { ErrorLink } from "@apollo/client/link/error";


import { useAuthStore } from "@/store/useAuthStore";

const httpLink = new HttpLink({
  uri: process.env.EXPO_PUBLIC_API_URL as string,
});

const authLink = new SetContextLink(async ({ headers }, _) => {
  const token = useAuthStore.getState().token;

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

const errorLink = new ErrorLink(({ graphQLErrors, networkError }: any) => {
  let unauthorized = false;
  
  if (graphQLErrors && graphQLErrors.length > 0) {
    unauthorized = graphQLErrors.some(
      (err: any) =>
        err?.extensions?.code === "UNAUTHENTICATED" ||
        (typeof err?.message === "string" &&
          (err.message.toLowerCase().includes("unauthorized") ||
            err.message.toLowerCase().includes("invalid or expired token")))
    );
  }

  if (!unauthorized && networkError) {
    const message = (networkError as any)?.message || "";
    if (
      (networkError as any)?.statusCode === 401 ||
      message.toLowerCase().includes("unauthorized") ||
      message.toLowerCase().includes("invalid or expired token")
    ) {
      unauthorized = true;
    }
  }

  if (unauthorized) {
    useAuthStore.getState().logout({ redirect: true });
  }
});

const client = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      InboxEntry: {
        keyFields: ["conversation"],
      },
      Conversation: {
        keyFields: ["id", "property"],
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: "cache-and-network",
    },
  },
});

export default client;
