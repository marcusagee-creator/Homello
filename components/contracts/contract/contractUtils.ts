import moment from "moment";
import type { Contract } from "@/lib/services/contractService";

/** Term overrides accepted by the backend schedule engine. */
export const CONTRACT_TERM_FIELDS = [
  { key: "contractLengthDays", label: "Contract length (days)", placeholder: "30" },
  { key: "inspectionPeriodDays", label: "Inspection period (days)", placeholder: "10" },
  { key: "appraisalBufferDays", label: "Appraisal buffer after inspection (days)", placeholder: "1" },
  { key: "appraisalCapDays", label: "Appraisal cap from acceptance (days)", placeholder: "14" },
  { key: "financingDays", label: "Financing contingency (days)", placeholder: "28" },
  { key: "walkthroughOffsetDays", label: "Walkthrough before closing (days)", placeholder: "3" },
] as const;

export type TermFieldKey = (typeof CONTRACT_TERM_FIELDS)[number]["key"];
export type StringMap = Record<string, string>;

export const EMPTY_TERM_STATE: Record<TermFieldKey, string> = {
  contractLengthDays: "",
  inspectionPeriodDays: "",
  appraisalBufferDays: "",
  appraisalCapDays: "",
  financingDays: "",
  walkthroughOffsetDays: "",
};

export const HIGH_STAKES_KEYS = ["financing", "closing"] as const;
export type HighStakesKey = (typeof HIGH_STAKES_KEYS)[number];

export const formatDateInputValue = (value?: string | Date | null) => {
  if (!value) return "";
  const parsed = moment(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "";
};

export const formatDateLabel = (value?: string | Date | null) => {
  if (!value) return "—";
  const parsed = moment(value);
  return parsed.isValid() ? parsed.format("MMM D, YYYY") : "—";
};

/** Low confidence or missing snippet → leave blank so the agent must enter it. */
export const shouldBlankForConfidence = (confidence?: string | null, snippet?: string | null) => {
  if (confidence === "low") return true;
  if (confidence && !snippet) return true;
  return false;
};

export const buildInitialTermState = (
  contract?: Contract | null
): Record<TermFieldKey, string> => {
  const next = { ...EMPTY_TERM_STATE };
  const terms = contract?.contractTerms ?? {};
  const claims = contract?.extraction?.termClaims ?? [];

  for (const field of CONTRACT_TERM_FIELDS) {
    const claim = claims.find((c) => c.field === field.key);
    if (shouldBlankForConfidence(claim?.confidence, claim?.snippet)) {
      next[field.key] = "";
      continue;
    }
    const raw = terms[field.key] ?? (field.key === "financingDays" ? terms.underwritingDays : undefined);
    next[field.key] = raw === 0 || raw ? String(raw) : "";
  }

  return next;
};

export const getTermClaim = (contract: Contract | null | undefined, field: string) =>
  contract?.extraction?.termClaims?.find((c) => c.field === field);

export const getStatusColor = (status: string) => {
  switch (status) {
    case "AwaitingDocument":
      return "bg-gray-500";
    case "Extracting":
      return "bg-blue-500";
    case "PendingConfirmation":
      return "bg-yellow-500";
    case "Confirmed":
      return "bg-green-500";
    case "ExtractionFailed":
      return "bg-red-500";
    case "Cancelled":
      return "bg-gray-700";
    default:
      return "bg-gray-500";
  }
};

export const getStatusText = (status: string) => {
  switch (status) {
    case "AwaitingDocument":
      return "Awaiting Contract Upload";
    case "Extracting":
      return "Extracting Dates...";
    case "PendingConfirmation":
      return "Pending Confirmation";
    case "Confirmed":
      return "Dates Confirmed";
    case "ExtractionFailed":
      return "Extraction Failed";
    case "Cancelled":
      return "Cancelled";
    default:
      return "Unknown Status";
  }
};
