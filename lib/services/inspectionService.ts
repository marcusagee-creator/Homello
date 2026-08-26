import client from "@/lib/ApolloClient";
import {
  createInspectionReportMutation,
  createRepairRequestsFromFindingsMutation,
  inspectionQuery,
  inspectionsByPropertyQuery,
  myInspectorAppointmentsQuery,
  scheduleInspectionMutation,
  updateInspectionAppointmentStatusMutation,
  updateInspectionFindingsMutation,
  uploadInspectionReportMutation,
  activeInspectionForPropertyQuery,
} from "@/lib/graphql/inspectionQueries";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { toBase64 } from "@/utils/image";

export interface InspectionSectionInput {
  name: string;
  status: string;
  notes?: string;
  photos?: string[];
}

export interface InspectionDocumentInput {
  url: string;
  publicId: string;
}

export interface InspectionFindingInput {
  id: string;
  title: string;
  severity: string;
  trade?: string;
  notes?: string;
  photoUrls?: string[];
  selectedForRepair: boolean;
  source?: string;
}

export interface CreateInspectionInput {
  propertyId: string;
  sections: InspectionSectionInput[];
  inspectionNotes?: string;
  inspectionDocuments?: InspectionDocumentInput[];
}

export interface ScheduleInspectionInput {
  propertyId: string;
  inspectorId: string;
  date: Date | string;
  time: string;
  estimatedPrice?: number;
  contactNote?: string;
}

export class InspectionService {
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

  async uploadDocument(uri: string, name: string): Promise<InspectionDocumentInput | null> {
    try {
      const token = await this.getAuthToken();
      const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace("/graphql", "/upload/user-document");

      if (!apiUrl) throw new Error("API URL not configured");

      const formData = new FormData();
      // @ts-ignore
      formData.append("file", {
        uri,
        name,
        type: name.endsWith(".pdf") ? "application/pdf" : "application/octet-stream",
      });

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${errorText}`);
      }

      const result = await response.json();
      const document = result.document ?? result;
      const url = document.url;
      const publicId = document.publicId || document.key;
      if (!url || !publicId) {
        throw new Error("Upload response missing url or publicId");
      }
      return { url, publicId };
    } catch (error) {
      console.log("Failed to upload document:", error);
      return null;
    }
  }

  async createInspectionReport(input: CreateInspectionInput) {
    const result = await client.mutate<{ createInspectionReport: any }>({
      mutation: createInspectionReportMutation,
      variables: { input },
    });
    return result.data?.createInspectionReport;
  }

  async scheduleInspection(input: ScheduleInspectionInput) {
    const result = await client.mutate<{ scheduleInspection: any }>({
      mutation: scheduleInspectionMutation,
      variables: { input },
    });
    return result.data?.scheduleInspection;
  }

  async updateAppointmentStatus(id: string, status: string) {
    const result = await client.mutate<{ updateInspectionAppointmentStatus: any }>({
      mutation: updateInspectionAppointmentStatusMutation,
      variables: { id, status },
    });
    return result.data?.updateInspectionAppointmentStatus;
  }

  async uploadInspectionReport(input: {
    inspectionId?: string;
    propertyId: string;
    sections: InspectionSectionInput[];
    inspectionNotes?: string;
    inspectionDocuments?: InspectionDocumentInput[];
  }) {
    const result = await client.mutate<{ uploadInspectionReport: any }>({
      mutation: uploadInspectionReportMutation,
      variables: { input },
    });
    return result.data?.uploadInspectionReport;
  }

  async updateFindings(id: string, findings: InspectionFindingInput[]) {
    const result = await client.mutate<{ updateInspectionFindings: any }>({
      mutation: updateInspectionFindingsMutation,
      variables: { id, findings },
    });
    return result.data?.updateInspectionFindings;
  }

  async createRepairRequestsFromFindings(inspectionId: string) {
    const result = await client.mutate<{ createRepairRequestsFromFindings: any[] }>({
      mutation: createRepairRequestsFromFindingsMutation,
      variables: { inspectionId },
    });
    return result.data?.createRepairRequestsFromFindings ?? [];
  }

  async getInspectionsByProperty(propertyId: string) {
    try {
      const result = await client.query<{ inspectionsByProperty: any[] }>({
        query: inspectionsByPropertyQuery,
        variables: { propertyId },
        fetchPolicy: "network-only",
      });
      return result.data?.inspectionsByProperty ?? [];
    } catch (error) {
      console.log("Failed to fetch inspections:", error);
      return [];
    }
  }

  async getActiveForProperty(propertyId: string) {
    try {
      const result = await client.query<{ activeInspectionForProperty: any }>({
        query: activeInspectionForPropertyQuery,
        variables: { propertyId },
        fetchPolicy: "network-only",
      });
      return result.data?.activeInspectionForProperty ?? null;
    } catch (error) {
      console.log("Failed to fetch active inspection for property:", error);
      return null;
    }
  }

  async getById(id: string) {
    const result = await client.query<{ inspection: any }>({
      query: inspectionQuery,
      variables: { id },
      fetchPolicy: "network-only",
    });
    return result.data?.inspection ?? null;
  }

  async myInspectorAppointments() {
    const result = await client.query<{ myInspectorAppointments: any[] }>({
      query: myInspectorAppointmentsQuery,
      fetchPolicy: "network-only",
    });
    return result.data?.myInspectorAppointments ?? [];
  }

  async preparePhotos(uris: string[]): Promise<string[]> {
    const base64s = await Promise.all(uris.map((u) => toBase64(u)));
    return base64s.filter((b): b is string => !!b);
  }
}

export const inspectionService = new InspectionService();
