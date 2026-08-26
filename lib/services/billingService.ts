import client from "@/lib/ApolloClient";
import { clientAgentMutations, clientAgentQueries } from "@/lib/graphql/clientAgentQueries";
import * as WebBrowser from "expo-web-browser";

export class BillingService {
  async getMySubscription() {
    const result = await client.query({
      query: clientAgentQueries.myAgentSubscription,
      fetchPolicy: "network-only",
    });
    return result.data?.myAgentSubscription;
  }

  async openCheckout(): Promise<boolean> {
    const result = await client.mutate<{ createAgentSubscriptionCheckout: { checkoutUrl: string } }>({
      mutation: clientAgentMutations.createAgentSubscriptionCheckout,
    });
    const url = result.data?.createAgentSubscriptionCheckout?.checkoutUrl;
    if (!url) return false;
    await WebBrowser.openBrowserAsync(url);
    return true;
  }

  async openPortal(): Promise<boolean> {
    const result = await client.mutate<{ createAgentSubscriptionPortal: { portalUrl: string } }>({
      mutation: clientAgentMutations.createAgentSubscriptionPortal,
    });
    const url = result.data?.createAgentSubscriptionPortal?.portalUrl;
    if (!url) return false;
    await WebBrowser.openBrowserAsync(url);
    return true;
  }
}

export const billingService = new BillingService();
