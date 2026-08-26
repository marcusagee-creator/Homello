import client from "@/lib/ApolloClient";
import { contractQueries } from "@/lib/graphql/contractQueries";
import { contractMutations } from "@/lib/graphql/contractMutations";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ContractDocument {
  url: string;
  key: string;
  mimeType: string;
  originalFileName: string;
  uploadedAt: Date;
}

export interface ContractAnchors {
  acceptanceDate?: string;
  acceptanceDateSource?: string;
  acceptanceSourcePage?: number;
  acceptanceSourceSnippet?: string;
  acceptanceConfidence?: string;
  closingDate?: string;
  closingDateSource?: string;
  closingSourcePage?: number;
  closingSourceSnippet?: string;
  closingConfidence?: string;
}

export interface TermClaim {
  field: string;
  count: number;
  dayType: string;
  cutoffTime?: string;
  page?: number;
  snippet: string;
  confidence: string;
}

export interface ContractExtractionMeta {
  model?: string;
  extractedAt?: string;
  thinkingSummary?: string;
  warnings?: string[];
  failureReason?: string;
  termClaims?: TermClaim[];
}

export interface ContractPersona {
  name: string;
  badgeLabel: string;
  avatarUrl?: string;
}

export interface ContractParty {
  role: string;
  otherRoleLabel?: string;
  name: string;
  email: string;
  phone?: string;
  sourceClause?: string;
}

export interface ContractPartyInput {
  role: string;
  otherRoleLabel?: string;
  name: string;
  email: string;
  phone?: string;
  sourceClause?: string;
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  profileImage?: {
    url?: string;
  };
  avatarUrl?: string;
}

export interface RelatedUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role?: string;
}

export interface MilestoneChangeLogEntry {
  at: string;
  previousDueDate: string;
  newDueDate: string;
  reason: string;
}

export interface MilestoneReminder {
  leadDays: number;
  sentAt: string;
}

export interface ExtractedTerm {
  field?: string;
  count?: number;
  dayType?: string;
  cutoffTime?: string;
}

export interface Milestone {
  key: string;
  label: string;
  isHardDeadline: boolean;
  dueDate: string;
  computedDefaultDate: string;
  explicitDate?: string;
  explicitSourceClause?: string;
  explicitConfidence?: string;
  sourcePage?: number;
  sourceSnippet?: string;
  extractedTerm?: ExtractedTerm;
  ruleApplied?: string;
  derivation?: string;
  discrepancyFlag: boolean;
  discrepancyNote?: string;
  isCompressed: boolean;
  isBreached: boolean;
  bufferDays?: number;
  dependsOnActual: boolean;
  status: string;
  actualCompletionDate?: string;
  notes?: string;
  remindersSent?: MilestoneReminder[];
  changeHistory?: MilestoneChangeLogEntry[];
}

export interface HighStakesConfirmEntry {
  confirmedAt: string;
  confirmedBy: string;
  dueDate: string;
}

export interface ConfirmationEditEntry {
  at: string;
  field: string;
  extractedValue?: string;
  correctedValue?: string;
  userId: string;
}

export interface ContractConfirmation {
  documentHash?: string;
  confirmedBy?: string;
  confirmedAt?: string;
  values?: Record<string, { dueDate?: string; computedDefaultDate?: string; derivation?: string }>;
  highStakes?: {
    financing?: HighStakesConfirmEntry;
    closing?: HighStakesConfirmEntry;
  };
  edits?: ConfirmationEditEntry[];
  needsReconfirm?: boolean;
}

export interface Contract {
  id: string;
  propertyId: string;
  isMlsProperty: boolean;
  buyerId?: string;
  buyerAgentId?: string;
  sellerId?: string;
  createdBy: string;
  status: string;
  document?: ContractDocument;
  contractTerms?: any;
  anchors?: ContractAnchors;
  milestones: Milestone[];
  extraction?: ContractExtractionMeta;
  confirmation?: ContractConfirmation;
  confirmedBy?: string;
  confirmedAt?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  persona: ContractPersona;
  parties?: ContractParty[];
  notifyUserIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export class ContractService {
  private isPermissionDeniedError(error: any): boolean {
    if (!error) return false;
    const message = error?.message ?? "";
    const gqlMessages: string[] =
      error?.graphQLErrors?.map?.((e: any) => e?.message ?? "").filter(Boolean) ?? [];
    const netMessages: string[] =
      (error?.networkError as any)?.result?.errors
        ?.map?.((e: any) => e?.message ?? "")
        .filter(Boolean) ?? [];
    const combined = [message, ...gqlMessages, ...netMessages].join(" ").toLowerCase();
    return (
      combined.includes("don't have permission") ||
      combined.includes("do not have permission") ||
      combined.includes("permission denied") ||
      combined.includes("not authorized") ||
      combined.includes("unauthorized") ||
      combined.includes("forbidden")
    );
  }

  private logGraphQLError(context: string, error: any) {
    const isPermissionDenied = this.isPermissionDeniedError(error);
    const log = isPermissionDenied ? console.warn : console.error;
    const prefix = isPermissionDenied
      ? `[ContractService] ${context} (permission denied, will return null):`
      : `[ContractService] ${context}:`;
    log(prefix, error);
    if (error?.graphQLErrors?.length) {
      log(
        `[ContractService] ${context} — GraphQL errors:`,
        JSON.stringify(error.graphQLErrors, null, 2)
      );
      for (const gqlErr of error.graphQLErrors) {
        log(`[ContractService] ${context} — GQL error details:`, {
          message: gqlErr.message,
          path: gqlErr.path,
          extensions: gqlErr.extensions,
        });
      }
    }
    if (error?.networkError) {
      log(`[ContractService] ${context} — Network error:`, error.networkError);
      if ((error.networkError as any)?.result?.errors) {
        log(
          `[ContractService] ${context} — Network result errors:`,
          JSON.stringify((error.networkError as any).result.errors, null, 2)
        );
      }
    }
    if (error?.message) {
      log(`[ContractService] ${context} — Message:`, error.message);
    }
    if (error?.stack && !isPermissionDenied) {
      console.error(`[ContractService] ${context} — Stack:`, error.stack);
    }
  }

  private async getAuthToken(): Promise<string | null> {
    let token = await AsyncStorage.getItem("accessToken");
    if (!token) {
      const persistedState = await AsyncStorage.getItem("auth-storage");
      if (persistedState) {
        try {
          const parsed = JSON.parse(persistedState);
          token = parsed.state?.token;
        } catch (e) {
          console.log("Error parsing auth-storage", e);
        }
      }
    }
    return token;
  }

  async uploadContractDocument(
    contractId: string,
    fileUri: string,
    fileName: string,
    mimeType: string
  ): Promise<Contract | null> {
    try {
      const token = await this.getAuthToken();
      const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace("/graphql", "/upload/contract-document");
      
      if (!apiUrl) throw new Error("API URL not configured");

      const formData = new FormData();
      // @ts-ignore
      formData.append("file", {
        uri: fileUri,
        name: fileName,
        type: mimeType,
      });
      formData.append("contractId", contractId);

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("[ContractService] Upload non-ok response:", {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`Upload failed: ${errorText}`);
      }

      const result = await response.json();
      return result.contract;
    } catch (error) {
      console.error("[ContractService] Failed to upload contract document:", error);
      if (error instanceof Error) {
        console.error("[ContractService] Error name:", error.name);
        console.error("[ContractService] Error message:", error.message);
        console.error("[ContractService] Error stack:", error.stack);
      }
      return null;
    }
  }

  async getContract(id: string): Promise<Contract | null> {
    try {
      const result = await client.query<{ contract: Contract }>({
        query: contractQueries.contract,
        variables: { id },
        fetchPolicy: "network-only",
      });
      const contract = result.data?.contract || null;
      if (contract?.status === "ExtractionFailed") {
        console.log("[ContractService] Contract loaded with ExtractionFailed status:", {
          contractId: id,
          failureReason: contract.extraction?.failureReason,
          warnings: contract.extraction?.warnings,
          model: contract.extraction?.model,
          extractedAt: contract.extraction?.extractedAt,
          thinkingSummary: contract.extraction?.thinkingSummary,
        });
      }
      return contract;
    } catch (error: any) {
      console.error("[ContractService] Failed to get contract:", error);
      if (error?.graphQLErrors?.length) {
        console.error("[ContractService] GraphQL errors:", JSON.stringify(error.graphQLErrors, null, 2));
      }
      if (error?.networkError) {
        console.error("[ContractService] Network error:", error.networkError);
      }
      if (error?.message) {
        console.error("[ContractService] Error message:", error.message);
      }
      return null;
    }
  }

  async getContractByProperty(propertyId: string): Promise<Contract | null> {
    try {
      const result = await client.query<{ contractByProperty: Contract }>({
        query: contractQueries.contractByProperty,
        variables: { propertyId },
        fetchPolicy: "network-only",
      });
      return result.data?.contractByProperty || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to get contract by property", error);
      return null;
    }
  }

  async getMyContracts(): Promise<Contract[]> {
    try {
      const result = await client.query<{ myContracts: Contract[] }>({
        query: contractQueries.myContracts,
        fetchPolicy: "network-only",
      });
      return result.data?.myContracts ?? [];
    } catch (error: any) {
      this.logGraphQLError("Failed to get my contracts", error);
      return [];
    }
  }

  async markPropertyUnderContract(input: any): Promise<Contract | null> {
    try {
      console.log("[ContractService] Calling markPropertyUnderContract with input:", input);
      const result = await client.mutate<{ markPropertyUnderContract: Contract }>({
        mutation: contractMutations.markPropertyUnderContract,
        variables: { input },
      });
      return result.data?.markPropertyUnderContract || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to mark property under contract", error);
      throw error;
    }
  }

  async retryContractExtraction(contractId: string): Promise<Contract | null> {
    try {
      console.log("[ContractService] Calling retryContractExtraction for:", contractId);
      const result = await client.mutate<{ retryContractExtraction: Contract }>({
        mutation: contractMutations.retryContractExtraction,
        variables: { contractId },
      });
      return result.data?.retryContractExtraction || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to retry extraction", error);
      throw error;
    }
  }

  async updateContractDates(contractId: string, input: any): Promise<Contract | null> {
    try {
      console.log("[ContractService] Calling updateContractDates:", { contractId, input });
      const result = await client.mutate<{ updateContractDates: Contract }>({
        mutation: contractMutations.updateContractDates,
        variables: { contractId, input },
      });
      return result.data?.updateContractDates || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to update contract dates", error);
      throw error;
    }
  }

  async confirmHighStakesDate(contractId: string, key: string): Promise<Contract | null> {
    try {
      console.log("[ContractService] Calling confirmHighStakesDate:", { contractId, key });
      const result = await client.mutate<{ confirmHighStakesDate: Contract }>({
        mutation: contractMutations.confirmHighStakesDate,
        variables: { contractId, key },
      });
      return result.data?.confirmHighStakesDate || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to confirm high-stakes date", error);
      throw error;
    }
  }

  async confirmContractDates(contractId: string): Promise<Contract | null> {
    try {
      console.log("[ContractService] Calling confirmContractDates for:", contractId);
      const result = await client.mutate<{ confirmContractDates: Contract }>({
        mutation: contractMutations.confirmContractDates,
        variables: { contractId },
      });
      return result.data?.confirmContractDates || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to confirm contract dates", error);
      throw error;
    }
  }

  async updateMilestoneStatus(contractId: string, input: any): Promise<Contract | null> {
    try {
      console.log("[ContractService] Calling updateMilestoneStatus:", { contractId, input });
      const result = await client.mutate<{ updateMilestoneStatus: Contract }>({
        mutation: contractMutations.updateMilestoneStatus,
        variables: { contractId, input },
      });
      return result.data?.updateMilestoneStatus || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to update milestone status", error);
      throw error;
    }
  }

  async cancelContract(contractId: string, reason?: string): Promise<Contract | null> {
    try {
      console.log("[ContractService] Calling cancelContract:", { contractId, reason });
      const result = await client.mutate<{ cancelContract: Contract }>({
        mutation: contractMutations.cancelContract,
        variables: { contractId, reason },
      });
      return result.data?.cancelContract || null;
    } catch (error: any) {
      this.logGraphQLError("Failed to cancel contract", error);
      throw error;
    }
  }

  async searchUsers(
    query: string,
    options?: { exactEmail?: boolean; limit?: number },
  ): Promise<User[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];

    try {
      const result = await client.query<{ users: { data: User[] } }>({
        query: contractQueries.searchUsers,
        variables: {
          search: trimmed,
          page: 1,
          limit: options?.limit ?? 25,
          exactEmail: options?.exactEmail ?? false,
        },
        fetchPolicy: "network-only",
        errorPolicy: "none",
      });
      const list = (result.data?.users?.data ?? []).filter(
        (u): u is User => !!u?.id && !!u?.email,
      );
      return list.map((u) => ({
        ...u,
        name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email,
        avatarUrl: u.profileImage?.url,
      }));
    } catch (error: any) {
      this.logGraphQLError("Failed to search users", error);
      // Re-throw so the UI can surface the failure instead of looking like "no matches".
      throw error;
    }
  }

  /**
   * Resolve extracted contract-party emails to registered Homello accounts
   * (exact email match). Used to pre-populate notify recipients after extraction.
   */
  async findRegisteredUsersForParties(parties: ContractParty[]): Promise<RelatedUser[]> {
    const relatedMap = new Map<string, RelatedUser>();
    const emailsSeen = new Set<string>();

    for (const party of parties) {
      const email = party.email?.trim();
      if (!email) continue;
      const emailKey = email.toLowerCase();
      if (emailsSeen.has(emailKey)) continue;
      emailsSeen.add(emailKey);

      try {
        const users = await this.searchUsers(email, { exactEmail: true, limit: 5 });
        for (const u of users) {
          if (!u.email || u.email.trim().toLowerCase() !== emailKey) continue;
          if (relatedMap.has(u.id)) continue;
          relatedMap.set(u.id, {
            id: u.id,
            email: u.email,
            name: u.name || party.name || u.email,
            avatarUrl: u.avatarUrl,
            role:
              party.role === "Other" && party.otherRoleLabel
                ? party.otherRoleLabel
                : party.role,
          });
        }
      } catch {
        // Skip individual email lookup failures.
      }
    }

    return Array.from(relatedMap.values());
  }

  async getRelatedUsers(contract: Contract): Promise<RelatedUser[]> {
    const relatedMap = new Map<string, RelatedUser>();

    try {
      // 1. Search accounts for extracted contract parties emails
      for (const party of contract.parties ?? []) {
        if (party.email?.trim()) {
          try {
            const users = await this.searchUsers(party.email.trim(), {
              exactEmail: true,
              limit: 5,
            });
            const emailKey = party.email.trim().toLowerCase();
            for (const u of users) {
              if (!u.email || u.email.trim().toLowerCase() !== emailKey) continue;
              if (!relatedMap.has(u.id)) {
                relatedMap.set(u.id, {
                  id: u.id,
                  email: u.email,
                  name: u.name || u.email,
                  avatarUrl: u.avatarUrl,
                  role: party.role === "Other" && party.otherRoleLabel ? party.otherRoleLabel : party.role,
                });
              }
            }
          } catch {
            // Skip party email lookup failures; continue with other sources.
          }
        }
      }

      // 2. Match main user account IDs if missing
      const mainIds = [contract.buyerId, contract.buyerAgentId, contract.sellerId, contract.createdBy].filter(Boolean) as string[];
      for (const uid of mainIds) {
        if (!relatedMap.has(uid)) {
          try {
            const users = await this.searchUsers(uid);
            if (users.length > 0) {
              const u = users[0];
              relatedMap.set(u.id, {
                id: u.id,
                email: u.email,
                name: u.name || u.email,
                avatarUrl: u.avatarUrl,
                role: uid === contract.buyerId ? "Buyer" : uid === contract.buyerAgentId ? "Buyer Agent" : uid === contract.sellerId ? "Seller" : "Contract Creator",
              });
            }
          } catch {
            // Skip id lookup failures; continue with other sources.
          }
        }
      }
    } catch (error: any) {
      this.logGraphQLError("Failed to fetch related users", error);
    }

    return Array.from(relatedMap.values());
  }
}

export const contractService = new ContractService();
