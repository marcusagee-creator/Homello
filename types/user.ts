import {  StatusRecord, UserDocument } from "@/lib/graphql/graphql.schema";

export type ProfileImage = {
  url: string | null;
  publicId: string | null;
};

export type Coordinates = {
  lat: number | null;
  lng: number | null;
};

export type PlaceLocation = {
  placeId?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  streetNumber?: string | null;
  route?: string | null;
  lat?: number | null;
  lng?: number | null;
};

export type UserPreferences = {
  minPrice?: number | null;
  maxPrice?: number | null;
  propertyType?: (string | null)[] | null;
  customPropertyType?: string | null;
  currentLocation?: Coordinates | null;
  preferredLocations?: (PlaceLocation | null)[] | null;
};

export type Address = {
  streetAddress?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  coordinates?: Coordinates | null;
};

export type PaymentMethod = {
  name?: string | null;
  cardNumber?: string | null;
  expiryDate?: string | null;
  CVV?: string | null;
  cardType?: string | null;
  zipCode?: string | null;
};

export type SocialMediaProfile = {
  platform?: string | null;
  url?: string | null;
};

export type LicenseDetail = {
  type?: string | null;
  state?: string | null;
  licenseNumber?: string | null;
  expiration?: string | null;
  licenseStatus?: string | null;
  note?: string | null;
};

export type ProfessionalDetails = {
  realEstateLicenseIds?: (LicenseDetail | null)[] | null;
  mlsIds?: (LicenseDetail | null)[] | null;
  serviceAreaLocation?: (PlaceLocation | null)[] | null;
  professionalStatus?: StatusRecord | null;
};

export type BankAccount = {
  type?: string | null;
  balance?: string | null;
};

export type PreQualificationDetails = {
  id?: string | null;
  homeBuyingJourneyStage?: string | null;
  targetPurchaseTimeframe?: string | null;
  targetLocation?: string | null;
  propertyUsage?: string | null;
  propertyType?: string | null;
  budget?: string | null;
  monthlyMortgageBudget?: string | null;
  downPaymentAvailable?: string | null;
  hasRealEstateAgent?: string | null;
  isUsCitizen?: string | null;
  citizenshipStatus?: string | null;
  hasForeclosure?: string | null;
  hasBankruptcy?: string | null;
  coBorrowerStatus?: string | null;
  militaryAffiliation?: string | null;
  firstTimeBuyer?: string | null;
  creditScore?: string | null;
  incomeSources?: (string | null)[] | null;
  annualIncomeBeforeTaxes?: string | null;
  grossAnnualIncome?: string | null;
  accounts?: (BankAccount | null)[] | null;
  additionalFundsPlanned?: string | null;
  preQualificationStatus?: StatusRecord | null;
};

export type UserDetails = {
  id?: string | null;
  user?: string | null;
  isEmailVerified?: boolean | null;
  isPhoneVerified?: boolean | null;
  identityStatus?: StatusRecord | null;
  bio?: string | null;
  address?: Address | null;
  bookmarkedProperties?: (string | null)[] | null;
  notificationPreferences?: (string | null)[] | null;
  paymentMethods?: (PaymentMethod | null)[] | null;
  socialMediaProfiles?: (SocialMediaProfile | null)[] | null;
  professionalDetails?: (ProfessionalDetails | null)[] | null;
  preQualificationDetails?: PreQualificationDetails | null;
  userDocuments?: (UserDocument | null)[] | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type User = {
  __typename?: "User";
  id?: string | null;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  profileImage?: ProfileImage | null;
  roles?: (string | null)[] | null;
  preferences?: UserPreferences | null;
  isActive?: boolean;
  isOnBoardingComplete?: boolean;
  isAccountDeactivated?: boolean;
  userDetails?: UserDetails | null;
  createdAt?: string;
  updatedAt?: string;
};
