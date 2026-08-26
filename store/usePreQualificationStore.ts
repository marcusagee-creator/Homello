import { create } from "zustand";

export type PreQualPropertyType =
  | "single_family"
  | "townhome_condo"
  | "mobile_manufactured"
  | null;

export type PreQualTimeline =
  | "0_3_months"
  | "4_6_months"
  | "7_plus_months"
  | "not_sure"
  | null;

export type PreQualPlans = "primary" | "vacation" | "investment" | null;

export type PreQualBuyingStage =
  | "found_home"
  | "within_one_month"
  | "one_to_three_months"
  | "three_to_six_months"
  | "more_than_six_months"
  | null;

export type PreQualHomeownerStatus = "own" | "rent" | "other" | null;

export type PreQualEmploymentStatus =
  | "employed"
  | "self_employed"
  | "retired"
  | null;

export type PreQualIncomeRange =
  | "gt_100k"
  | "75_100k"
  | "50_75k"
  | "30_50k"
  | "lt_30k"
  | null;

export type PreQualCreditScore =
  | "excellent_750_plus"
  | "good_680_719"
  | "fair_620_679"
  | "poor_619_below"
  | null;

export type PreQualCitizenshipStatus =
  | "permanent_resident"
  | "non_permanent_resident"
  | "other"
  | null;

export type PreQualBorrowerType = "borrower" | "co_borrower" | null;

export type JourneyStatus =
  | "thinking_about_buying"
  | "touring_open_houses"
  | "making_offers"
  | "signed_purchase_contract"
  | null;

type PreQualificationState = {
  selectedLenderId: string | null;
  minPrice: string | null;
  maxPrice: string | null;
  monthlyMortgage: string | null;
  propertyType: PreQualPropertyType;
  journeyStatus: JourneyStatus;
  timeline: PreQualTimeline;

  downPayment: string | null;
  employmentStatus: PreQualEmploymentStatus;
  annualIncomeRange: PreQualIncomeRange;
  creditScore: PreQualCreditScore;
  hasBankruptcyOrForeclosurePast3Years: boolean | null;
  isUSCitizen: boolean | null;
  citizenshipStatus: PreQualCitizenshipStatus;
  hasForeclosurePast7Years: boolean | null;
  hasBankruptcyShortSalePast4Years: boolean | null;
  hasMilitaryAffiliation: boolean | null;
  incomeSources: string[];
  yearlyIncome: string | null;
  annualGrossIncome: string | null;
  openedAccounts: string[];
  checkingsSavingsBalance: string | null;
  brokerageBalance: string | null;
  useAdditionalFunds: boolean | null;
  additionalFundsAmount: string | null;
  borrowerType: PreQualBorrowerType;

  location: string | null;
  latitude: number | null;
  longitude: number | null;

  plans: PreQualPlans;
  stage: PreQualBuyingStage;

  workingWithAgent: boolean | null;
  homeownerStatus: PreQualHomeownerStatus;
  firstTimeBuyer: boolean | null;

  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phoneCountryCode: string;
  phoneNumber: string | null;
  currentStreetAddress: string | null;
  currentUnit: string | null;
  currentCity: string | null;
  currentState: string | null;
  currentZipCode: string | null;
  otp: string;
  phoneVerified: boolean;

  setSelectedLenderId: (v: string | null) => void;
  setMinPrice: (v: string | null) => void;
  setMaxPrice: (v: string | null) => void;
  setMonthlyMortgage: (v: string | null) => void;
  setPropertyType: (v: PreQualPropertyType) => void;
  setJourneyStatus: (v: JourneyStatus) => void;
  setTimeline: (v: PreQualTimeline) => void;
  setDownPayment: (v: string | null) => void;
  setEmploymentStatus: (v: PreQualEmploymentStatus) => void;
  setAnnualIncomeRange: (v: PreQualIncomeRange) => void;
  setCreditScore: (v: PreQualCreditScore) => void;
  setHasBankruptcyOrForeclosurePast3Years: (v: boolean | null) => void;
  setIsUSCitizen: (v: boolean | null) => void;
  setCitizenshipStatus: (v: PreQualCitizenshipStatus) => void;
  setHasForeclosurePast7Years: (v: boolean | null) => void;
  setHasBankruptcyShortSalePast4Years: (v: boolean | null) => void;
  setHasMilitaryAffiliation: (v: boolean | null) => void;
  setIncomeSources: (v: string[]) => void;
  setYearlyIncome: (v: string | null) => void;
  setAnnualGrossIncome: (v: string | null) => void;
  setOpenedAccounts: (v: string[]) => void;
  setCheckingsSavingsBalance: (v: string | null) => void;
  setBrokerageBalance: (v: string | null) => void;
  setUseAdditionalFunds: (v: boolean | null) => void;
  setAdditionalFundsAmount: (v: string | null) => void;
  setBorrowerType: (v: PreQualBorrowerType) => void;
  setLocation: (v: string | null) => void;
  setLatitude: (v: number | null) => void;
  setLongitude: (v: number | null) => void;
  setPlans: (v: PreQualPlans) => void;
  setStage: (v: PreQualBuyingStage) => void;
  setWorkingWithAgent: (v: boolean | null) => void;
  setHomeownerStatus: (v: PreQualHomeownerStatus) => void;
  setFirstTimeBuyer: (v: boolean | null) => void;
  setFirstName: (v: string | null) => void;
  setLastName: (v: string | null) => void;
  setEmail: (v: string | null) => void;
  setPhoneCountryCode: (v: string) => void;
  setPhoneNumber: (v: string | null) => void;
  setCurrentStreetAddress: (v: string | null) => void;
  setCurrentUnit: (v: string | null) => void;
  setCurrentCity: (v: string | null) => void;
  setCurrentState: (v: string | null) => void;
  setCurrentZipCode: (v: string | null) => void;
  setOtp: (v: string) => void;
  setPhoneVerified: (v: boolean) => void;
  reset: () => void;
};

const initialState: Pick<
  PreQualificationState,
  | "selectedLenderId"
  | "minPrice"
  | "maxPrice"
  | "monthlyMortgage"
  | "propertyType"
  | "journeyStatus"
  | "timeline"
  | "downPayment"
  | "employmentStatus"
  | "annualIncomeRange"
  | "creditScore"
  | "hasBankruptcyOrForeclosurePast3Years"
  | "isUSCitizen"
  | "citizenshipStatus"
  | "hasForeclosurePast7Years"
  | "hasBankruptcyShortSalePast4Years"
  | "hasMilitaryAffiliation"
  | "incomeSources"
  | "yearlyIncome"
  | "annualGrossIncome"
  | "openedAccounts"
  | "checkingsSavingsBalance"
  | "brokerageBalance"
  | "useAdditionalFunds"
  | "additionalFundsAmount"
  | "borrowerType"
  | "location"
  | "latitude"
  | "longitude"
  | "plans"
  | "stage"
  | "workingWithAgent"
  | "homeownerStatus"
  | "firstTimeBuyer"
  | "firstName"
  | "lastName"
  | "email"
  | "phoneCountryCode"
  | "phoneNumber"
  | "currentStreetAddress"
  | "currentUnit"
  | "currentCity"
  | "currentState"
  | "currentZipCode"
  | "otp"
  | "phoneVerified"
> = {
  selectedLenderId: null,
  minPrice: null,
  maxPrice: null,
  monthlyMortgage: null,
  propertyType: null,
  journeyStatus: null,
  timeline: null,
  downPayment: null,
  employmentStatus: null,
  annualIncomeRange: null,
  creditScore: null,
  hasBankruptcyOrForeclosurePast3Years: null,
  isUSCitizen: null,
  citizenshipStatus: null,
  hasForeclosurePast7Years: null,
  hasBankruptcyShortSalePast4Years: null,
  hasMilitaryAffiliation: null,
  incomeSources: [],
  yearlyIncome: null,
  annualGrossIncome: null,
  openedAccounts: [],
  checkingsSavingsBalance: null,
  brokerageBalance: null,
  useAdditionalFunds: null,
  additionalFundsAmount: null,
  borrowerType: null,
  location: null,
  latitude: null,
  longitude: null,
  plans: null,
  stage: null,
  workingWithAgent: null,
  homeownerStatus: null,
  firstTimeBuyer: null,
  firstName: null,
  lastName: null,
  email: null,
  phoneCountryCode: "+1",
  phoneNumber: null,
  currentStreetAddress: null,
  currentUnit: null,
  currentCity: null,
  currentState: null,
  currentZipCode: null,
  otp: "",
  phoneVerified: false,
};

export const usePreQualificationStore = create<PreQualificationState>(
  (set) => ({
    ...initialState,
    setSelectedLenderId: (v) => set({ selectedLenderId: v }),
    setMinPrice: (v) => set({ minPrice: v }),
    setMaxPrice: (v) => set({ maxPrice: v }),
    setMonthlyMortgage: (v) => set({ monthlyMortgage: v }),
    setPropertyType: (v) => set({ propertyType: v }),
    setJourneyStatus: (v) => set({ journeyStatus: v }),
    setTimeline: (v) => set({ timeline: v }),
    setDownPayment: (v) => set({ downPayment: v }),
    setEmploymentStatus: (v) => set({ employmentStatus: v }),
    setAnnualIncomeRange: (v) => set({ annualIncomeRange: v }),
    setCreditScore: (v) => set({ creditScore: v }),
    setHasBankruptcyOrForeclosurePast3Years: (v) =>
      set({ hasBankruptcyOrForeclosurePast3Years: v }),
    setIsUSCitizen: (v) => set({ isUSCitizen: v }),
    setCitizenshipStatus: (v) => set({ citizenshipStatus: v }),
    setHasForeclosurePast7Years: (v) => set({ hasForeclosurePast7Years: v }),
    setHasBankruptcyShortSalePast4Years: (v) =>
      set({ hasBankruptcyShortSalePast4Years: v }),
    setHasMilitaryAffiliation: (v) => set({ hasMilitaryAffiliation: v }),
    setIncomeSources: (v) => set({ incomeSources: v }),
    setYearlyIncome: (v) => set({ yearlyIncome: v }),
    setAnnualGrossIncome: (v) => set({ annualGrossIncome: v }),
    setOpenedAccounts: (v) => set({ openedAccounts: v }),
    setCheckingsSavingsBalance: (v) => set({ checkingsSavingsBalance: v }),
    setBrokerageBalance: (v) => set({ brokerageBalance: v }),
    setUseAdditionalFunds: (v) => set({ useAdditionalFunds: v }),
    setAdditionalFundsAmount: (v) => set({ additionalFundsAmount: v }),
    setBorrowerType: (v) => set({ borrowerType: v }),
    setLocation: (v) => set({ location: v }),
    setLatitude: (v) => set({ latitude: v }),
    setLongitude: (v) => set({ longitude: v }),
    setPlans: (v) => set({ plans: v }),
    setStage: (v) => set({ stage: v }),
    setWorkingWithAgent: (v) => set({ workingWithAgent: v }),
    setHomeownerStatus: (v) => set({ homeownerStatus: v }),
    setFirstTimeBuyer: (v) => set({ firstTimeBuyer: v }),
    setFirstName: (v) => set({ firstName: v }),
    setLastName: (v) => set({ lastName: v }),
    setEmail: (v) => set({ email: v }),
    setPhoneCountryCode: (v) => set({ phoneCountryCode: v }),
    setPhoneNumber: (v) => set({ phoneNumber: v }),
    setCurrentStreetAddress: (v) => set({ currentStreetAddress: v }),
    setCurrentUnit: (v) => set({ currentUnit: v }),
    setCurrentCity: (v) => set({ currentCity: v }),
    setCurrentState: (v) => set({ currentState: v }),
    setCurrentZipCode: (v) => set({ currentZipCode: v }),
    setOtp: (v) => set({ otp: v }),
    setPhoneVerified: (v) => set({ phoneVerified: v }),
    reset: () => set({ ...initialState }),
  }),
);
