import { create } from "zustand";

export type EmploymentStatus = "Self employed" | "Employee" | "Unemployed" | "Other" | null;

export type RentalHistory = {
  address: string;
  landlordName: string;
  landlordPhone: string;
  lengthOfStay: string;
  reasonOfLeaving: string;
};

export type RentalDocument = {
  uri: string;
  name?: string;
  publicId?: string;
};

export type RentalApplicationState = {
  // Step 1: Personal Info
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  dob: string;
  idFrontPage: RentalDocument | null;

  // Step 2: Employment & Income
  employmentStatus: EmploymentStatus;
  businessName: string;
  registrationNumber: string;
  annualIncome: string;
  employerName: string;
  jobTitle: string;
  monthlyIncome: string;
  employmentLength: string;

  // Step 3: Rental History
  currentAddress: string;
  landlordName: string;
  landlordPhone: string;
  lengthOfStay: string;
  reasonForLeaving: string;
  previousAddresses: RentalHistory[];

  // Step 4: Occupants & Documents
  numberOfOccupants: string;
  hasPet: boolean | null;
  bankStatement: RentalDocument | null;
  proofOfIncome: RentalDocument | null;

  // Metadata
  propertyId: string | null;
  isMls: boolean;

  // Actions
  setPersonalInfo: (info: Partial<Pick<RentalApplicationState, "firstName" | "lastName" | "phone" | "email" | "dob" | "idFrontPage">>) => void;
  setEmploymentInfo: (info: Partial<Pick<RentalApplicationState, "employmentStatus" | "businessName" | "registrationNumber" | "annualIncome" | "employerName" | "jobTitle" | "monthlyIncome" | "employmentLength">>) => void;
  setRentalHistory: (history: Partial<Pick<RentalApplicationState, "currentAddress" | "landlordName" | "landlordPhone" | "lengthOfStay" | "reasonForLeaving">>) => void;
  addPreviousAddress: (address: RentalHistory) => void;
  removePreviousAddress: (index: number) => void;
  setOccupantsInfo: (info: Partial<Pick<RentalApplicationState, "numberOfOccupants" | "hasPet" | "bankStatement" | "proofOfIncome">>) => void;
  setPropertyInfo: (propertyId: string, isMls: boolean) => void;
  reset: () => void;
};

const initialState: Omit<RentalApplicationState, "setPersonalInfo" | "setEmploymentInfo" | "setRentalHistory" | "addPreviousAddress" | "removePreviousAddress" | "setOccupantsInfo" | "setPropertyInfo" | "reset"> = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  dob: "",
  idFrontPage: null,

  employmentStatus: null,
  businessName: "",
  registrationNumber: "",
  annualIncome: "",
  employerName: "",
  jobTitle: "",
  monthlyIncome: "",
  employmentLength: "",

  currentAddress: "",
  landlordName: "",
  landlordPhone: "",
  lengthOfStay: "",
  reasonForLeaving: "",
  previousAddresses: [],

  numberOfOccupants: "1",
  hasPet: null,
  bankStatement: null,
  proofOfIncome: null,

  propertyId: null,
  isMls: false,
};

export const useRentalApplicationStore = create<RentalApplicationState>()((set) => ({
  ...initialState,

  setPersonalInfo: (info) => set((state) => ({ ...state, ...info })),
  setEmploymentInfo: (info) => set((state) => ({ ...state, ...info })),
  setRentalHistory: (history) => set((state) => ({ ...state, ...history })),
  addPreviousAddress: (address) => set((state) => ({ previousAddresses: [...state.previousAddresses, address] })),
  removePreviousAddress: (index) => set((state) => ({ previousAddresses: state.previousAddresses.filter((_, i) => i !== index) })),
  setOccupantsInfo: (info) => set((state) => ({ ...state, ...info })),
  setPropertyInfo: (propertyId, isMls) => set({ propertyId, isMls }),
  reset: () => set({ ...initialState }),
}));
