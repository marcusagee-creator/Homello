import client from "@/lib/ApolloClient";
import {
  compareBidsQuery,
  confirmRepairCompleteMutation,
  myContractorAppointmentsQuery,
  myContractorQuoteRequestsQuery,
  providerReliabilityQuery,
  repairAppointmentByRepairQuery,
  repairBoardQuery,
  repairRequestQuery,
  requestQuotesMutation,
  requestRepairAppointmentMutation,
  respondToQuoteRequestMutation,
  selectContractorMutation,
  submitBidMutation,
  updateRepairAppointmentStatusMutation,
  uploadRepairProofMutation,
} from "@/lib/graphql/repairQueries";

export class RepairService {
  async getBoard(propertyId: string) {
    const result = await client.query<{ repairBoard: any[] }>({
      query: repairBoardQuery,
      variables: { propertyId },
      fetchPolicy: "network-only",
    });
    return result.data?.repairBoard ?? [];
  }

  async getRepairRequest(id: string) {
    const result = await client.query<{ repairRequest: any }>({
      query: repairRequestQuery,
      variables: { id },
      fetchPolicy: "network-only",
    });
    return result.data?.repairRequest ?? null;
  }

  async compareBids(repairRequestId: string) {
    const result = await client.query<{ compareBids: any[] }>({
      query: compareBidsQuery,
      variables: { repairRequestId },
      fetchPolicy: "network-only",
    });
    return result.data?.compareBids ?? [];
  }

  async myContractorQuoteRequests() {
    const result = await client.query<{ myContractorQuoteRequests: any[] }>({
      query: myContractorQuoteRequestsQuery,
      fetchPolicy: "network-only",
    });
    return result.data?.myContractorQuoteRequests ?? [];
  }

  async myContractorAppointments() {
    const result = await client.query<{ myContractorAppointments: any[] }>({
      query: myContractorAppointmentsQuery,
      fetchPolicy: "network-only",
    });
    return result.data?.myContractorAppointments ?? [];
  }

  async getAppointment(repairRequestId: string) {
    const result = await client.query<{ repairAppointmentByRepair: any }>({
      query: repairAppointmentByRepairQuery,
      variables: { repairRequestId },
      fetchPolicy: "network-only",
    });
    return result.data?.repairAppointmentByRepair ?? null;
  }

  async getReliability(userId: string) {
    const result = await client.query<{ providerReliability: any }>({
      query: providerReliabilityQuery,
      variables: { userId },
      fetchPolicy: "network-only",
    });
    return result.data?.providerReliability ?? null;
  }

  async requestQuotes(
    repairRequestId: string,
    contractorIds: string[],
    deadline?: Date,
  ) {
    const result = await client.mutate<{ requestQuotes: any[] }>({
      mutation: requestQuotesMutation,
      variables: { repairRequestId, contractorIds, deadline },
    });
    return result.data?.requestQuotes ?? [];
  }

  async respondToQuoteRequest(id: string, accept: boolean) {
    const result = await client.mutate<{ respondToQuoteRequest: any }>({
      mutation: respondToQuoteRequestMutation,
      variables: { id, accept },
    });
    return result.data?.respondToQuoteRequest;
  }

  async submitBid(input: {
    quoteRequestId: string;
    amount: number;
    earliestAvailability?: Date;
    notes?: string;
    documents?: { url: string; publicId: string }[];
  }) {
    const result = await client.mutate<{ submitBid: any }>({
      mutation: submitBidMutation,
      variables: { input },
    });
    return result.data?.submitBid;
  }

  async selectContractor(repairRequestId: string, bidId: string) {
    const result = await client.mutate<{ selectContractor: any }>({
      mutation: selectContractorMutation,
      variables: { repairRequestId, bidId },
    });
    return result.data?.selectContractor;
  }

  async requestAppointment(input: {
    repairRequestId: string;
    date: Date | string;
    time: string;
    note?: string;
  }) {
    const result = await client.mutate<{ requestRepairAppointment: any }>({
      mutation: requestRepairAppointmentMutation,
      variables: { input },
    });
    return result.data?.requestRepairAppointment;
  }

  async updateAppointmentStatus(id: string, status: string) {
    const result = await client.mutate<{ updateRepairAppointmentStatus: any }>({
      mutation: updateRepairAppointmentStatusMutation,
      variables: { id, status },
    });
    return result.data?.updateRepairAppointmentStatus;
  }

  async uploadProof(
    repairRequestId: string,
    documents: { url: string; publicId: string; kind?: string }[],
    notes?: string,
  ) {
    const result = await client.mutate<{ uploadRepairProof: any }>({
      mutation: uploadRepairProofMutation,
      variables: { repairRequestId, documents, notes },
    });
    return result.data?.uploadRepairProof;
  }

  async confirmComplete(repairRequestId: string) {
    const result = await client.mutate<{ confirmRepairComplete: any }>({
      mutation: confirmRepairCompleteMutation,
      variables: { repairRequestId },
    });
    return result.data?.confirmRepairComplete;
  }
}

export const repairService = new RepairService();
