import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomDateInput from "@/components/input/CustomDateInput";
import CustomInput from "@/components/input/CustomInput";
import { CheckCircle, AlertTriangle } from "lucide-react-native";
import { CONTRACT_TERM_FIELDS, formatDateLabel, getTermClaim } from "./contractUtils";
import type { Contract } from "@/lib/services/contractService";
import type { TermFieldKey } from "./contractUtils";
import { cn } from "@/utils/cn";

type Props = {
  contract: Contract;
  acceptanceDate: string;
  closingDate: string;
  onAcceptanceChange: (v: string) => void;
  onClosingChange: (v: string) => void;
  termInputs: Record<TermFieldKey, string>;
  onTermChange: (key: TermFieldKey, value: string) => void;
  showTermOverrides: boolean;
  onToggleTermOverrides: () => void;
  isSavingDates: boolean;
  isConfirming: boolean;
  isConfirmingHighStakes: string | null;
  onSaveDates: () => void;
  onConfirmHighStakes: (key: "financing" | "closing") => void;
  onConfirmDates: () => void;
};

const ProvenanceBlock = ({
  snippet,
  page,
  confidence,
  lowConfidence,
}: {
  snippet?: string | null;
  page?: number | null;
  confidence?: string | null;
  lowConfidence?: boolean;
}) => {
  if (!snippet && !lowConfidence) return null;
  return (
    <View
      className={cn(
        "mt-3 p-3 rounded-xl border",
        lowConfidence ? "bg-amber-50 border-amber-200" : "bg-gray-50 border-gray-200"
      )}
    >
      {lowConfidence && (
        <View className="flex-row items-center gap-2 mb-2">
          <AlertTriangle size={14} color="#d97706" />
          <CustomText className="text-amber-800 font-semibold" size={12}>
            Low confidence — enter this value from the contract
          </CustomText>
        </View>
      )}
      {!!snippet && (
        <>
          <CustomText className="font-semibold text-gray-900" size={12}>
            Contract snippet{page ? ` (p. ${page})` : ""}
          </CustomText>
          <CustomText className="text-gray-700 mt-1" size={12}>
            “{snippet}”
          </CustomText>
        </>
      )}
      {!!confidence && (
        <CustomText className="text-gray-500 mt-1" size={11}>
          Confidence: {confidence}
        </CustomText>
      )}
    </View>
  );
};

const ConfirmDatesSection = ({
  contract,
  acceptanceDate,
  closingDate,
  onAcceptanceChange,
  onClosingChange,
  termInputs,
  onTermChange,
  showTermOverrides,
  onToggleTermOverrides,
  isSavingDates,
  isConfirming,
  isConfirmingHighStakes,
  onSaveDates,
  onConfirmHighStakes,
  onConfirmDates,
}: Props) => {
  const acceptanceLow =
    contract.anchors?.acceptanceConfidence === "low" ||
    (!!contract.anchors?.acceptanceConfidence && !contract.anchors?.acceptanceSourceSnippet);
  const closingLow =
    contract.anchors?.closingConfidence === "low" ||
    (!!contract.anchors?.closingConfidence && !contract.anchors?.closingSourceSnippet);

  const financingConfirmed = !!contract.confirmation?.highStakes?.financing;
  const closingConfirmed = !!contract.confirmation?.highStakes?.closing;
  const needsReconfirm = !!contract.confirmation?.needsReconfirm;
  const canFinalConfirm =
    (contract.status === "PendingConfirmation" || needsReconfirm) &&
    financingConfirmed &&
    closingConfirmed;

  const financingMilestone = contract.milestones?.find((m) => m.key === "financing");
  const closingMilestone = contract.milestones?.find((m) => m.key === "closing");

  return (
    <View className="mb-6">
      <CustomText className="font-bold mb-2" size={18}>
        Confirm Dates & Terms
      </CustomText>
      <CustomText className="text-gray-500 mb-3" size={14}>
        Verify each date against the contract. You remain responsible for deadline accuracy — Homello
        does not guarantee extracted dates.
      </CustomText>

      {needsReconfirm && (
        <View className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200">
          <CustomText className="text-amber-900 font-semibold" size={13}>
            Dates changed after confirmation
          </CustomText>
          <CustomText className="text-amber-800 mt-1" size={12}>
            Re-confirm Financing and Closing, then confirm again before treating the schedule as
            broadcast-safe.
          </CustomText>
        </View>
      )}

      <View className="p-4 border border-gray-200 rounded-2xl mb-4">
        <CustomDateInput
          label="Acceptance date"
          value={acceptanceDate}
          onChangeText={onAcceptanceChange}
          showStar
        />
        <CustomText className="text-gray-500 mt-2" size={12}>
          Current source: {contract.anchors?.acceptanceDateSource || "manual"}
        </CustomText>
        <ProvenanceBlock
          snippet={contract.anchors?.acceptanceSourceSnippet}
          page={contract.anchors?.acceptanceSourcePage}
          confidence={contract.anchors?.acceptanceConfidence}
          lowConfidence={acceptanceLow}
        />
      </View>

      <View className="p-4 border border-gray-200 rounded-2xl mb-4">
        <CustomDateInput
          label="Closing date"
          value={closingDate}
          onChangeText={onClosingChange}
        />
        <CustomText className="text-gray-500 mt-2" size={12}>
          Current source: {contract.anchors?.closingDateSource || "derived"}
        </CustomText>
        {closingMilestone?.derivation ? (
          <CustomText className="text-gray-600 mt-1" size={12}>
            {closingMilestone.derivation}
          </CustomText>
        ) : (
          <CustomText className="text-gray-400 mt-1" size={11}>
            If the backend is deriving closing from contract length, leaving this unchanged preserves
            that behavior.
          </CustomText>
        )}
        <ProvenanceBlock
          snippet={contract.anchors?.closingSourceSnippet}
          page={contract.anchors?.closingSourcePage}
          confidence={contract.anchors?.closingConfidence}
          lowConfidence={closingLow}
        />
      </View>

      <Pressable
        onPress={onToggleTermOverrides}
        className="mb-4 p-4 border border-gray-200 rounded-2xl"
      >
        <CustomText className="font-semibold" size={15}>
          {showTermOverrides ? "Hide" : "Show"} term overrides
        </CustomText>
        <CustomText className="text-gray-500 mt-1" size={12}>
          Inspection, financing, appraisal, and walkthrough day-count windows.
        </CustomText>
      </Pressable>

      {showTermOverrides && (
        <View className="p-4 border border-gray-200 rounded-2xl mb-4">
          {CONTRACT_TERM_FIELDS.map((field, index) => {
            const claim = getTermClaim(contract, field.key);
            const low =
              claim?.confidence === "low" || (!!claim?.confidence && !claim?.snippet);
            return (
              <View key={field.key} className={cn(index !== 0 && "mt-4")}>
                <CustomInput
                  label={field.label}
                  value={termInputs[field.key]}
                  onChangeText={(text) => onTermChange(field.key, text)}
                  placeholder={field.placeholder}
                  keyboardType="numeric"
                  hideIcon
                />
                <ProvenanceBlock
                  snippet={claim?.snippet}
                  page={claim?.page}
                  confidence={claim?.confidence}
                  lowConfidence={low}
                />
                {claim?.dayType === "business" && (
                  <CustomText className="text-amber-700 mt-1" size={11}>
                    Contract states business days — engine currently applies calendar days. Verify
                    carefully.
                  </CustomText>
                )}
              </View>
            );
          })}
          <CustomText className="text-gray-400 mt-3" size={11}>
            Blank fields are left unchanged when saving.
          </CustomText>
        </View>
      )}

      <CustomButton
        className="mb-3"
        onPress={onSaveDates}
        loading={isSavingDates}
        label={
          contract.status === "ExtractionFailed"
            ? "Save Dates & Build Timeline"
            : "Save Date Changes"
        }
      />

      {(contract.status === "PendingConfirmation" ||
        contract.status === "Confirmed" ||
        needsReconfirm) && (
        <View className="mb-3 p-4 border border-gray-200 rounded-2xl">
          <CustomText className="font-semibold mb-2" size={15}>
            High-stakes confirms
          </CustomText>
          <CustomText className="text-gray-500 mb-3" size={12}>
            Financing and closing require separate confirmation before deadline tracking starts.
          </CustomText>

          <View className="mb-3">
            <CustomText className="text-gray-800" size={14}>
              Financing — {formatDateLabel(financingMilestone?.dueDate)}
            </CustomText>
            {!!financingMilestone?.derivation && (
              <CustomText className="text-gray-500 mt-1" size={12}>
                {financingMilestone.derivation}
              </CustomText>
            )}
            {financingConfirmed ? (
              <CustomText className="text-green-700 mt-2" size={12}>
                Confirmed {formatDateLabel(contract.confirmation?.highStakes?.financing?.confirmedAt)}
              </CustomText>
            ) : (
              <CustomButton
                className="mt-2"
                onPress={() => onConfirmHighStakes("financing")}
                loading={isConfirmingHighStakes === "financing"}
                label="Confirm Financing"
              />
            )}
          </View>

          <View>
            <CustomText className="text-gray-800" size={14}>
              Closing — {formatDateLabel(contract.anchors?.closingDate ?? closingMilestone?.dueDate)}
            </CustomText>
            {!!closingMilestone?.derivation && (
              <CustomText className="text-gray-500 mt-1" size={12}>
                {closingMilestone.derivation}
              </CustomText>
            )}
            {closingConfirmed ? (
              <CustomText className="text-green-700 mt-2" size={12}>
                Confirmed {formatDateLabel(contract.confirmation?.highStakes?.closing?.confirmedAt)}
              </CustomText>
            ) : (
              <CustomButton
                className="mt-2"
                onPress={() => onConfirmHighStakes("closing")}
                loading={isConfirmingHighStakes === "closing"}
                label="Confirm Closing"
              />
            )}
          </View>
        </View>
      )}

      {canFinalConfirm && (
        <CustomButton
          className="mb-0 flex-row items-center justify-center gap-2"
          onPress={onConfirmDates}
          loading={isConfirming}
        >
          {!isConfirming && (
            <>
              <CheckCircle size={20} color="#fff" />
              <CustomText className="text-white font-bold" size={16}>
                Confirm Dates & Start Tracking
              </CustomText>
            </>
          )}
        </CustomButton>
      )}

      {contract.status === "Confirmed" && !needsReconfirm && (
        <View className="mt-3 p-3 rounded-xl bg-green-50 border border-green-100">
          <CustomText className="text-green-900 font-semibold" size={13}>
            Dates confirmed
          </CustomText>
          <CustomText className="text-green-800 mt-1" size={12}>
            Confirmed {formatDateLabel(contract.confirmation?.confirmedAt ?? contract.confirmedAt)}
            {contract.confirmation?.documentHash
              ? ` · doc ${contract.confirmation.documentHash.slice(0, 10)}…`
              : ""}
          </CustomText>
          {!!contract.confirmation?.edits?.length && (
            <CustomText className="text-green-700 mt-2" size={11}>
              {contract.confirmation.edits.length} correction
              {contract.confirmation.edits.length === 1 ? "" : "s"} logged during review.
            </CustomText>
          )}
        </View>
      )}
    </View>
  );
};

export default ConfirmDatesSection;
