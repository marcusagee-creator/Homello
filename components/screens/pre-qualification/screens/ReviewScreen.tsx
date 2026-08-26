import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import { formatPhoneNumber } from "@/utils/formatters";

const ReviewScreen = () => {
  const selectedLenderId = usePreQualificationStore((s) => s.selectedLenderId);
  const firstName = usePreQualificationStore((s) => s.firstName);
  const lastName = usePreQualificationStore((s) => s.lastName);
  const phoneNumber = usePreQualificationStore((s) => s.phoneNumber);
  const phoneVerified = usePreQualificationStore((s) => s.phoneVerified);
  const minPrice = usePreQualificationStore((s) => s.minPrice);
  const maxPrice = usePreQualificationStore((s) => s.maxPrice);
  const propertyType = usePreQualificationStore((s) => s.propertyType);
  const downPayment = usePreQualificationStore((s) => s.downPayment);
  const creditScore = usePreQualificationStore((s) => s.creditScore);
  const hasForeclosurePast7Years = usePreQualificationStore(
    (s) => s.hasForeclosurePast7Years,
  );
  const hasBankruptcyShortSalePast4Years = usePreQualificationStore(
    (s) => s.hasBankruptcyShortSalePast4Years,
  );
  const location = usePreQualificationStore((s) => s.location);
  const plans = usePreQualificationStore((s) => s.plans);
  const workingWithAgent = usePreQualificationStore((s) => s.workingWithAgent);
  const firstTimeBuyer = usePreQualificationStore((s) => s.firstTimeBuyer);
  const yearlyIncome = usePreQualificationStore((s) => s.yearlyIncome);
  const annualGrossIncome = usePreQualificationStore(
    (s) => s.annualGrossIncome,
  );
  const isUSCitizen = usePreQualificationStore((s) => s.isUSCitizen);
  const citizenshipStatus = usePreQualificationStore(
    (s) => s.citizenshipStatus,
  );
  const borrowerType = usePreQualificationStore((s) => s.borrowerType);
  const hasMilitaryAffiliation = usePreQualificationStore(
    (s) => s.hasMilitaryAffiliation,
  );
  const currentStreetAddress = usePreQualificationStore(
    (s) => s.currentStreetAddress,
  );
  const currentUnit = usePreQualificationStore((s) => s.currentUnit);
  const currentCity = usePreQualificationStore((s) => s.currentCity);
  const currentState = usePreQualificationStore((s) => s.currentState);
  const currentZipCode = usePreQualificationStore((s) => s.currentZipCode);

  const displayName = [firstName, lastName].filter(Boolean).join(" ");
  const displayPhone = formatPhoneNumber(phoneNumber) || "";
  const displayAddress = [
    currentStreetAddress,
    currentUnit ? `Unit ${currentUnit}` : null,
    currentCity,
    currentState,
    currentZipCode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <View className="gap-4">
      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Lender
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {selectedLenderId ? selectedLenderId : "Not selected"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Name
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {displayName || "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Phone
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {displayPhone || "Not set"}
          {phoneVerified ? " (Verified)" : ""}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Address
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {displayAddress || "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Budget
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {[minPrice, maxPrice].filter(Boolean).join(" - ") || "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Down payment
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {downPayment || "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Property type
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {propertyType ?? "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Location
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {location ?? "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Plans
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {plans ?? "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Working with agent
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {workingWithAgent == null
            ? "Not set"
            : workingWithAgent
              ? "Yes"
              : "No"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          First-time buyer
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {firstTimeBuyer == null ? "Not set" : firstTimeBuyer ? "Yes" : "No"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Credit score
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {creditScore
            ? creditScore === "excellent_750_plus"
              ? "Excellent (750+)"
              : creditScore === "good_680_719"
                ? "Good (680 to 719)"
                : creditScore === "fair_620_679"
                  ? "Fair (620 to 679)"
                  : "Poor (619 and below)"
            : "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Yearly income (before taxes)
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {yearlyIncome || "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Annual Gross income
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {annualGrossIncome || "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          US Citizen
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {isUSCitizen == null ? "Not set" : isUSCitizen ? "Yes" : "No"}
        </CustomText>
      </View>

      {!isUSCitizen && (
        <View className="rounded-[18px] border border-border bg-white px-4 py-4">
          <CustomText className="text-black/50 mb-1" size={12}>
            Citizenship status
          </CustomText>
          <CustomText className="text-black font-semibold" size={15}>
            {citizenshipStatus || "Not set"}
          </CustomText>
        </View>
      )}

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Foreclosure (past 7 years)
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {hasForeclosurePast7Years == null
            ? "Not set"
            : hasForeclosurePast7Years
              ? "Yes"
              : "No"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Bankruptcy / Short Sale (past 4 years)
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {hasBankruptcyShortSalePast4Years == null
            ? "Not set"
            : hasBankruptcyShortSalePast4Years
              ? "Yes"
              : "No"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Borrower type
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {borrowerType || "Not set"}
        </CustomText>
      </View>

      <View className="rounded-[18px] border border-border bg-white px-4 py-4">
        <CustomText className="text-black/50 mb-1" size={12}>
          Military affiliation
        </CustomText>
        <CustomText className="text-black font-semibold" size={15}>
          {hasMilitaryAffiliation == null
            ? "Not set"
            : hasMilitaryAffiliation
              ? "Yes"
              : "No"}
        </CustomText>
      </View>
    </View>
  );
};

export default ReviewScreen;
