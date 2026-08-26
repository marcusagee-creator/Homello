import { Role } from "@/lib/graphql/graphql.schema";

export const PROFESSIONAL_ACCOUNT_ROLES = [
  Role.Agent,
  Role.Lender,
  Role.Contractor,
  Role.Inspector,
] as const;

export type ProfessionalAccountRole =
  (typeof PROFESSIONAL_ACCOUNT_ROLES)[number];

export const PROFESSIONAL_ROLE_COPY: Record<
  ProfessionalAccountRole,
  { title: string; subtitle: string; licenseLabel: string; companyLabel: string }
> = {
  [Role.Agent]: {
    title: "Real estate agent",
    subtitle: "Help buyers and sellers with homes for sale or rent.",
    licenseLabel: "Real estate license",
    companyLabel: "Brokerage",
  },
  [Role.Lender]: {
    title: "Lender",
    subtitle: "Help clients finance a purchase with mortgage products.",
    licenseLabel: "NMLS / mortgage license",
    companyLabel: "Lender / company",
  },
  [Role.Contractor]: {
    title: "Contractor",
    subtitle: "Handle repairs, renovations, and trade work on deals.",
    licenseLabel: "Contractor license",
    companyLabel: "Company",
  },
  [Role.Inspector]: {
    title: "Inspector",
    subtitle: "Provide home inspections and reports for buyers.",
    licenseLabel: "Inspector license",
    companyLabel: "Company",
  },
};

export const PROFESSIONAL_SPECIALTIES: Record<ProfessionalAccountRole, string[]> = {
  [Role.Agent]: [
    "Buyer’s agent",
    "Listing agent",
    "Luxury",
    "First-time buyers",
    "Rentals",
    "Investment",
  ],
  [Role.Lender]: ["Conventional", "FHA", "VA", "Jumbo", "Refinance", "First-time buyers"],
  [Role.Contractor]: [
    "General contractor",
    "Kitchen",
    "Bath",
    "HVAC",
    "Roofing",
    "Electrical",
    "Plumbing",
  ],
  [Role.Inspector]: ["General", "Pest", "Radon", "Mold", "Structural", "Sewer"],
};

export const getProfessionalLicenses = (details: any) => {
  if (details?.licenses?.length) return details.licenses;
  return details?.realEstateLicenseIds || [];
};

export const toLicenseInputs = (licenses?: any[] | null) =>
  (licenses ?? []).map((license) => ({
    type: license?.type || "Agent",
    state: license?.state || "",
    licenseNumber: license?.licenseNumber || "",
    expiration: license?.expiration || "",
  }));

export const toServiceAreaInputs = (areas?: any[] | null) =>
  (areas ?? []).map((loc) => ({
    placeId: loc?.placeId || "",
    address: loc?.address || "",
    city: loc?.city || "",
    state: loc?.state || "",
    lat: loc?.lat || 0,
    lng: loc?.lng || 0,
  }));
