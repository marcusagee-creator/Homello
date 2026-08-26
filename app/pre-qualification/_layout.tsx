import { Stack, router, type Href } from "expo-router";
import PreQualHeader from "@/components/screens/pre-qualification/components/PreQualHeader";
import PreQualShell from "@/components/screens/pre-qualification/components/PreQualShell";
import Toast from "react-native-toast-message";
import {
  usePreQualificationStore,
  JourneyStatus,
  PreQualTimeline,
  PreQualPlans,
  PreQualPropertyType,
  PreQualCitizenshipStatus,
  PreQualBorrowerType,
  PreQualCreditScore,
} from "@/store/usePreQualificationStore";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState, useEffect } from "react";
import { userAuthService } from "@/lib/services/userAuthService";
import { preQualificationService } from "@/lib/services/preQualificationService";
import {
  PreQualificationDetailsInput,
  VerificationStatus,
} from "@/lib/graphql/graphql.schema";
import { useAuthStore } from "@/store/useAuthStore";
import { useQuery } from "@tanstack/react-query";
import { formatE164 } from "@/utils/formatters";

export default function OnboardingLayout() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const userId = useAuthStore((s) => s.userId);

  const setJourneyStatus = usePreQualificationStore((s) => s.setJourneyStatus);
  const setTimeline = usePreQualificationStore((s) => s.setTimeline);
  const setLocation = usePreQualificationStore((s) => s.setLocation);
  const setPlans = usePreQualificationStore((s) => s.setPlans);
  const setPropertyType = usePreQualificationStore((s) => s.setPropertyType);
  const setMinPrice = usePreQualificationStore((s) => s.setMinPrice);
  const setMaxPrice = usePreQualificationStore((s) => s.setMaxPrice);
  const setMonthlyMortgage = usePreQualificationStore(
    (s) => s.setMonthlyMortgage,
  );
  const setDownPayment = usePreQualificationStore((s) => s.setDownPayment);
  const setWorkingWithAgent = usePreQualificationStore(
    (s) => s.setWorkingWithAgent,
  );
  const setFirstTimeBuyer = usePreQualificationStore(
    (s) => s.setFirstTimeBuyer,
  );
  const setCreditScore = usePreQualificationStore((s) => s.setCreditScore);
  const setIncomeSources = usePreQualificationStore((s) => s.setIncomeSources);
  const setYearlyIncome = usePreQualificationStore((s) => s.setYearlyIncome);
  const setAnnualGrossIncome = usePreQualificationStore(
    (s) => s.setAnnualGrossIncome,
  );
  const setOpenedAccounts = usePreQualificationStore(
    (s) => s.setOpenedAccounts,
  );
  const setCheckingsSavingsBalance = usePreQualificationStore(
    (s) => s.setCheckingsSavingsBalance,
  );
  const setBrokerageBalance = usePreQualificationStore(
    (s) => s.setBrokerageBalance,
  );
  const setUseAdditionalFunds = usePreQualificationStore(
    (s) => s.setUseAdditionalFunds,
  );
  const setAdditionalFundsAmount = usePreQualificationStore(
    (s) => s.setAdditionalFundsAmount,
  );
  const setHasBankruptcyOrForeclosurePast3Years = usePreQualificationStore(
    (s) => s.setHasBankruptcyOrForeclosurePast3Years,
  );
  const setIsUSCitizen = usePreQualificationStore((s) => s.setIsUSCitizen);
  const setCitizenshipStatus = usePreQualificationStore(
    (s) => s.setCitizenshipStatus,
  );
  const setHasForeclosurePast7Years = usePreQualificationStore(
    (s) => s.setHasForeclosurePast7Years,
  );
  const setHasBankruptcyShortSalePast4Years = usePreQualificationStore(
    (s) => s.setHasBankruptcyShortSalePast4Years,
  );
  const setHasMilitaryAffiliation = usePreQualificationStore(
    (s) => s.setHasMilitaryAffiliation,
  );
  const setBorrowerType = usePreQualificationStore((s) => s.setBorrowerType);
  const setFirstName = usePreQualificationStore((s) => s.setFirstName);
  const setLastName = usePreQualificationStore((s) => s.setLastName);
  const setEmail = usePreQualificationStore((s) => s.setEmail);
  const setPhoneNumber = usePreQualificationStore((s) => s.setPhoneNumber);
  const setCurrentStreetAddress = usePreQualificationStore(
    (s) => s.setCurrentStreetAddress,
  );
  const setCurrentCity = usePreQualificationStore((s) => s.setCurrentCity);
  const setCurrentState = usePreQualificationStore((s) => s.setCurrentState);
  const setCurrentZipCode = usePreQualificationStore(
    (s) => s.setCurrentZipCode,
  );
  const setPhoneVerified = usePreQualificationStore((s) => s.setPhoneVerified);

  const { data: userData } = useQuery({
    queryKey: ["user-details", userId],
    queryFn: () => userAuthService.getCurrentUser(userId!),
    enabled: !!userId,
  });

  const { data: preQualData } = useQuery({
    queryKey: ["user-prequalification-details", userId],
    queryFn: () => preQualificationService.getUserPreQualificationDetails(),
    enabled: !!userId,
  });

  useEffect(() => {
    if (userData?.success && userData.data) {
      const user = userData.data;
      const userDetails = user.userDetails;

      if (user.firstName) setFirstName(user.firstName);
      if (user.lastName) setLastName(user.lastName);
      if (user.email) setEmail(user.email);
      if (user.phone) setPhoneNumber(user.phone);

      if (userDetails) {
        if (userDetails.isPhoneVerified)
          setPhoneVerified(userDetails.isPhoneVerified);
        if (userDetails.address) {
          if (userDetails.address.streetAddress)
            setCurrentStreetAddress(userDetails.address.streetAddress);
          if (userDetails.address.city)
            setCurrentCity(userDetails.address.city);
          if (userDetails.address.state)
            setCurrentState(userDetails.address.state);
          if (userDetails.address.zipCode)
            setCurrentZipCode(userDetails.address.zipCode);
        }
      }
    }
  }, [userData]);

  useEffect(() => {
    if (preQualData?.success && preQualData.data) {
      const preQual = preQualData.data;

      if (preQual.homeBuyingJourneyStage)
        setJourneyStatus(preQual.homeBuyingJourneyStage as JourneyStatus);
      if (preQual.targetPurchaseTimeframe)
        setTimeline(preQual.targetPurchaseTimeframe as PreQualTimeline);
      if (preQual.targetLocation) setLocation(preQual.targetLocation);
      if (preQual.propertyUsage)
        setPlans(preQual.propertyUsage as PreQualPlans);
      if (preQual.propertyType)
        setPropertyType(preQual.propertyType as PreQualPropertyType);

      if (preQual.budget) {
        const prices = preQual.budget.split(" - ");
        if (prices[0]) setMinPrice(prices[0]);
        if (prices[1]) setMaxPrice(prices[1]);
      }

      if (preQual.monthlyMortgageBudget)
        setMonthlyMortgage(preQual.monthlyMortgageBudget);
      if (preQual.downPaymentAvailable)
        setDownPayment(preQual.downPaymentAvailable);
      if (preQual.hasRealEstateAgent)
        setWorkingWithAgent(preQual.hasRealEstateAgent === "true");
      if (preQual.isUsCitizen) setIsUSCitizen(preQual.isUsCitizen === "true");
      if (preQual.citizenshipStatus)
        setCitizenshipStatus(
          preQual.citizenshipStatus as PreQualCitizenshipStatus,
        );
      if (preQual.hasForeclosure)
        setHasForeclosurePast7Years(preQual.hasForeclosure === "true");
      if (preQual.hasBankruptcy)
        setHasBankruptcyShortSalePast4Years(preQual.hasBankruptcy === "true");
      if (preQual.coBorrowerStatus)
        setBorrowerType(preQual.coBorrowerStatus as PreQualBorrowerType);
      if (preQual.militaryAffiliation)
        setHasMilitaryAffiliation(preQual.militaryAffiliation === "true");
      if (preQual.firstTimeBuyer)
        setFirstTimeBuyer(preQual.firstTimeBuyer === "true");
      if (preQual.creditScore)
        setCreditScore(preQual.creditScore as PreQualCreditScore);
      if (preQual.incomeSources)
        setIncomeSources(preQual.incomeSources.filter(Boolean) as string[]);
      if (preQual.annualIncomeBeforeTaxes)
        setYearlyIncome(preQual.annualIncomeBeforeTaxes);
      if (preQual.grossAnnualIncome)
        setAnnualGrossIncome(preQual.grossAnnualIncome);

      if (preQual.accounts) {
        const accounts = preQual.accounts.filter(Boolean);
        setOpenedAccounts(
          accounts.map((a: any) => a?.type).filter(Boolean) as string[],
        );
        accounts.forEach((a: any) => {
          if (a?.type === "checkings_savings")
            setCheckingsSavingsBalance(a.balance || "");
          if (a?.type === "brokerage") setBrokerageBalance(a.balance || "");
        });
      }

      if (preQual.additionalFundsPlanned) {
        setUseAdditionalFunds(preQual.additionalFundsPlanned !== "None");
        setAdditionalFundsAmount(
          preQual.additionalFundsPlanned === "None"
            ? ""
            : preQual.additionalFundsPlanned,
        );
      }
    }
  }, [preQualData]);

  const propertyType = usePreQualificationStore((s) => s.propertyType);
  const journeyStatus = usePreQualificationStore((s) => s.journeyStatus);
  const timeline = usePreQualificationStore((s) => s.timeline);
  const location = usePreQualificationStore((s) => s.location);
  const plans = usePreQualificationStore((s) => s.plans);
  const workingWithAgent = usePreQualificationStore((s) => s.workingWithAgent);
  const firstTimeBuyer = usePreQualificationStore((s) => s.firstTimeBuyer);
  const minPrice = usePreQualificationStore((s) => s.minPrice);
  const maxPrice = usePreQualificationStore((s) => s.maxPrice);
  const monthlyMortgage = usePreQualificationStore((s) => s.monthlyMortgage);
  const downPayment = usePreQualificationStore((s) => s.downPayment);
  const employmentStatus = usePreQualificationStore((s) => s.employmentStatus);
  const annualIncomeRange = usePreQualificationStore(
    (s) => s.annualIncomeRange,
  );
  const creditScore = usePreQualificationStore((s) => s.creditScore);
  const incomeSources = usePreQualificationStore((s) => s.incomeSources);
  const yearlyIncome = usePreQualificationStore((s) => s.yearlyIncome);
  const annualGrossIncome = usePreQualificationStore(
    (s) => s.annualGrossIncome,
  );
  const openedAccounts = usePreQualificationStore((s) => s.openedAccounts);
  const checkingsSavingsBalance = usePreQualificationStore(
    (s) => s.checkingsSavingsBalance,
  );
  const brokerageBalance = usePreQualificationStore((s) => s.brokerageBalance);
  const useAdditionalFunds = usePreQualificationStore(
    (s) => s.useAdditionalFunds,
  );
  const additionalFundsAmount = usePreQualificationStore(
    (s) => s.additionalFundsAmount,
  );
  const hasBankruptcyOrForeclosurePast3Years = usePreQualificationStore(
    (s) => s.hasBankruptcyOrForeclosurePast3Years,
  );
  const isUSCitizen = usePreQualificationStore((s) => s.isUSCitizen);
  const citizenshipStatus = usePreQualificationStore(
    (s) => s.citizenshipStatus,
  );
  const hasForeclosurePast7Years = usePreQualificationStore(
    (s) => s.hasForeclosurePast7Years,
  );
  const hasBankruptcyShortSalePast4Years = usePreQualificationStore(
    (s) => s.hasBankruptcyShortSalePast4Years,
  );
  const hasMilitaryAffiliation = usePreQualificationStore(
    (s) => s.hasMilitaryAffiliation,
  );
  const borrowerType = usePreQualificationStore((s) => s.borrowerType);
  const firstName = usePreQualificationStore((s) => s.firstName);
  const lastName = usePreQualificationStore((s) => s.lastName);
  const email = usePreQualificationStore((s) => s.email);
  const phoneNumber = usePreQualificationStore((s) => s.phoneNumber);
  const currentStreetAddress = usePreQualificationStore(
    (s) => s.currentStreetAddress,
  );
  const currentUnit = usePreQualificationStore((s) => s.currentUnit);
  const currentCity = usePreQualificationStore((s) => s.currentCity);
  const currentState = usePreQualificationStore((s) => s.currentState);
  const currentZipCode = usePreQualificationStore((s) => s.currentZipCode);
  const latitude = usePreQualificationStore((s) => s.latitude);
  const longitude = usePreQualificationStore((s) => s.longitude);
  const reset = usePreQualificationStore((s) => s.reset);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const input: PreQualificationDetailsInput = {
        homeBuyingJourneyStage: journeyStatus,
        targetPurchaseTimeframe: timeline,
        targetLocation: location,
        propertyUsage: plans,
        propertyType: propertyType,
        budget: [minPrice, maxPrice].filter(Boolean).join(" - "),
        monthlyMortgageBudget: monthlyMortgage,
        downPaymentAvailable: downPayment,
        hasRealEstateAgent: String(workingWithAgent),
        isUsCitizen: String(isUSCitizen),
        citizenshipStatus: citizenshipStatus,
        hasForeclosure: String(hasForeclosurePast7Years),
        hasBankruptcy: String(hasBankruptcyShortSalePast4Years),
        coBorrowerStatus: borrowerType,
        militaryAffiliation: String(hasMilitaryAffiliation),
        firstTimeBuyer: String(firstTimeBuyer),
        creditScore: creditScore,
        incomeSources: incomeSources,
        annualIncomeBeforeTaxes: yearlyIncome,
        grossAnnualIncome: annualGrossIncome,
        accounts: openedAccounts.map((type) => ({
          type,
          balance:
            (type === "checkings_savings"
              ? checkingsSavingsBalance
              : type === "brokerage"
                ? brokerageBalance
                : "") || "",
        })),
        additionalFundsPlanned: useAdditionalFunds
          ? additionalFundsAmount
          : "None",
      };

      const result =
        await preQualificationService.updatePreQualificationDetails(input);

      if (result.success) {
        // Update personal details as well
        if (userId) {
          await userAuthService.updateUser(userId, {
            firstName,
            lastName,
            phone: formatE164(phoneNumber),
          });

          // Update user address with unit, city, state, zip
          await preQualificationService.addUpdateUserAddress({
            streetAddress: currentUnit
              ? `${currentStreetAddress}, Unit ${currentUnit}`
              : currentStreetAddress,
            city: currentCity,
            state: currentState,
            zipCode: currentZipCode,
            coordinates:
              latitude && longitude ? { lat: latitude, lng: longitude } : null,
          });

          await preQualificationService.updatePreQualificationStatus(
            userId,
            VerificationStatus.Approved,
          );
        }

        Toast.show({
          type: "success",
          text1: "Request submitted",
          text2: "Your pre-qualification request has been sent.",
        });
        reset();
        router.replace("/(tabs)/profile" as unknown as Href);
      } else {
        Toast.show({
          type: "error",
          text1: "Submission failed",
          text2: "Something went wrong. Please try again later.",
        });
      }
    } catch (error) {
      console.log("Error submitting pre-qualification:", JSON.stringify(error));
      Toast.show({
        type: "error",
        text1: "Submission error",
        text2: "Failed to submit request.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const readyForSubmit = useMemo(
    () =>
      !!journeyStatus &&
      !!timeline &&
      !!propertyType &&
      !!location &&
      !!plans &&
      !!monthlyMortgage &&
      workingWithAgent != null &&
      firstTimeBuyer != null &&
      !!(minPrice || maxPrice) &&
      !!downPayment &&
      !!yearlyIncome &&
      !!annualGrossIncome &&
      !!creditScore &&
      incomeSources.length > 0 &&
      isUSCitizen != null &&
      (isUSCitizen === true || !!citizenshipStatus) &&
      hasForeclosurePast7Years != null &&
      hasBankruptcyShortSalePast4Years != null &&
      hasMilitaryAffiliation != null &&
      !!borrowerType &&
      !!firstName &&
      !!lastName &&
      !!email &&
      !!phoneNumber &&
      !!currentStreetAddress &&
      !!currentCity &&
      !!currentState &&
      !!currentZipCode &&
      openedAccounts.length > 0 &&
      (!openedAccounts.includes("checkings_savings") ||
        !!checkingsSavingsBalance) &&
      (!openedAccounts.includes("brokerage") || !!brokerageBalance) &&
      useAdditionalFunds !== null &&
      (useAdditionalFunds === false || !!additionalFundsAmount),
    [
      additionalFundsAmount,
      annualGrossIncome,
      borrowerType,
      brokerageBalance,
      checkingsSavingsBalance,
      citizenshipStatus,
      creditScore,
      currentCity,
      currentState,
      currentStreetAddress,
      currentZipCode,
      downPayment,
      email,
      firstName,
      firstTimeBuyer,
      hasBankruptcyShortSalePast4Years,
      hasForeclosurePast7Years,
      hasMilitaryAffiliation,
      incomeSources,
      isUSCitizen,
      journeyStatus,
      lastName,
      location,
      maxPrice,
      minPrice,
      monthlyMortgage,
      openedAccounts,
      phoneNumber,
      plans,
      propertyType,
      timeline,
      useAdditionalFunds,
      workingWithAgent,
      yearlyIncome,
    ],
  );

  return (
    <>
      <StatusBar style="dark" />
      <PreQualHeader  />
      <Stack
        screenLayout={(props: any) => {
          const name = props.route?.name as string;

          const routeConfig: Record<
            string,
            {
              question: string;
              continueLabel?: string;
              disabled?: boolean;
              onContinue?: () => void;
              next?: string;
              questionClassName?: string;
              contentClassName?: string;
            }
          > = {
            index: {
              question: "Where are you in your Home Buying Journey?",
              disabled: !journeyStatus,
              next: "buying-stage",
            },
            "buying-stage": {
              question: "When are you looking to buy?",
              disabled: !timeline,
              next: "location",
            },

            location: {
              question: "Where are you looking to buy a home?",
              disabled: !location,
              next: "plans",
            },
            plans: {
              question: "How will you use your new home?",
              disabled: !plans,
              next: "property-type",
            },
            "property-type": {
              question: "What kind of home are you looking to buy?",
              disabled: !propertyType,
              next: "budget",
            },
            budget: {
              question: "How much are you planning to spend on your new house?",
              disabled: !(minPrice || maxPrice),
              next: "monthly-mortgage",
            },
            "monthly-mortgage": {
              question:
                "How much are you willing to pay per month for a mortgage?",
              disabled: !monthlyMortgage,
              next: "down-payment",
            },
            "down-payment": {
              question:
                "How much are you willing to spend upfront to cover your down payment and closing costs?",
              disabled: !downPayment,
              next: "personal-details",
            },
            "personal-details": {
              question: "",
              disabled:
                !firstName ||
                !lastName ||
                !email ||
                !phoneNumber ||
                !currentStreetAddress ||
                !currentCity ||
                !currentState ||
                !currentZipCode,
              next: "agent",
              contentClassName: "mt-0",
            },
            agent: {
              question: "Are you currently working with a real estate agent?",
              disabled: workingWithAgent == null,
              next: "us-citizen",
            },
            "us-citizen": {
              question: "Are you a US citizen?",
              disabled: isUSCitizen == null,
              next:
                isUSCitizen === false ? "citizenship-status" : "foreclosure",
            },
            "citizenship-status": {
              question: "What's your citizenship status?",
              disabled: !citizenshipStatus,
              next: "foreclosure",
            },
            foreclosure: {
              question:
                "Have you heard a foreclosure within the past 7 years?*",
              disabled: hasForeclosurePast7Years == null,
              next: "bankruptcy-short-sale",
            },
            "bankruptcy-short-sale": {
              question:
                "Have you had bankruptcy or short sale in the past 4 years?*",
              disabled: hasBankruptcyShortSalePast4Years == null,
              next: "borrower-type",
            },
            "borrower-type": {
              question:
                "Are you buying this home on your own or with someone?*",
              disabled: !borrowerType,
              next: "military-affiliation",
            },
            "military-affiliation": {
              question: "Do you or  your spouse have a military affiliation?*",
              disabled: hasMilitaryAffiliation == null,
              next: "first-time",
              contentClassName: "mt-0",
            },
            "first-time": {
              question: "Are you a first time Home buyer?*",
              disabled: firstTimeBuyer == null,
              next: "credit-score",
              contentClassName: "mt-0",
            },
            "credit-score": {
              question: "What is your credit score?",
              disabled: !creditScore,
              next: "income-sources",
              contentClassName: "mt-0",
            },
            "income-sources": {
              question: "What are your current sources of income?",
              disabled: incomeSources.length === 0,
              next: "yearly-income",
              contentClassName: "mt-0",
            },
            "yearly-income": {
              question: "How much did you make per year before taxes?",
              disabled: !yearlyIncome,
              next: "annual-gross-income",
            },
            "annual-gross-income": {
              question: "Annual Gross income?",
              disabled: !annualGrossIncome,
              next: "accounts-opened",
            },
            "accounts-opened": {
              question: "What account do you currently have opened?",
              disabled: openedAccounts.length === 0,
              next: "additional-funds",
              contentClassName: "mt-0",
            },
            "additional-funds": {
              question:
                "Do you plan to use any additional funds to purchase your home?",
              disabled:
                useAdditionalFunds === null ||
                (useAdditionalFunds === true && !additionalFundsAmount),
              next: "review",
              contentClassName: "mt-0",
            },
            review: {
              question: "Review your information",
              continueLabel: isSubmitting ? "Submitting..." : "Submit request",
              disabled: !readyForSubmit || isSubmitting,
              onContinue: handleSubmit,
            },
          };

          const config = routeConfig[name] || {
            question: "",
            disabled: false,
          };

          const handleContinue = () => {
            if (config.onContinue) {
              config.onContinue();
              return;
            }
            if (config.next) {
              props.navigation.navigate(config.next as never);
            }
          };

          return (
            <PreQualShell
              question={config.question}
              onContinue={handleContinue}
              continueDisabled={config.disabled}
              continueLabel={config.continueLabel}
              questionClassName={config.questionClassName}
              contentClassName={config.contentClassName}
            >
              {props.children}
            </PreQualShell>
          );
        }}
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="index" options={{ animation: "none" }} />
        <Stack.Screen name="buying-stage" />
        <Stack.Screen name="location" />
        <Stack.Screen name="plans" />
        <Stack.Screen name="property-type" />
        <Stack.Screen name="budget" />
        <Stack.Screen name="monthly-mortgage" />
        <Stack.Screen name="down-payment" />
        <Stack.Screen name="personal-details" />
        <Stack.Screen name="us-citizen" />
        <Stack.Screen name="citizenship-status" />
        <Stack.Screen name="foreclosure" />
        <Stack.Screen name="bankruptcy-short-sale" />
        <Stack.Screen name="borrower-type" />
        <Stack.Screen name="military-affiliation" />
        <Stack.Screen name="first-time" />
        <Stack.Screen name="credit-score" />
        <Stack.Screen name="income-sources" />
        <Stack.Screen name="yearly-income" />
        <Stack.Screen name="annual-gross-income" />
        <Stack.Screen name="accounts-opened" />
        <Stack.Screen name="additional-funds" />
        <Stack.Screen name="agent" />
        <Stack.Screen name="review" />
      </Stack>
    </>
  );
}
