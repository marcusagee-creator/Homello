import React, { useEffect, useMemo, useState } from "react";
import { View, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { contractService, type Contract, type Milestone, type ContractParty } from "@/lib/services/contractService";
import Toast from "react-native-toast-message";
import {
  formatDateInputValue,
  buildInitialTermState,
  EMPTY_TERM_STATE,
  CONTRACT_TERM_FIELDS,
  shouldBlankForConfidence,
  ContractHeader,
  ContractStatusBanner,
  ContractDocumentCard,
  AwaitingDocumentSection,
  ExtractingSection,
  ExtractionFailedSection,
  ExtractionWarningsCard,
  ConfirmDatesSection,
  CancelContractSection,
  CancelledContractCard,
  MilestoneCard,
  CollapsibleSection,
  ContractPartiesSection,
  ContractNotifyUsersSection,
} from "@/components/contracts/contract";
import type { TermFieldKey, StringMap, MilestoneStatusKey } from "@/components/contracts/contract";

const ContractManagerScreen = () => {
  const { contractId } = useLocalSearchParams<{ contractId: string }>();
  const { top, bottom } = useInsets();
  const queryClient = useQueryClient();
  const [pollingInterval, setPollingInterval] = useState<number | false>(false);
  const [acceptanceDate, setAcceptanceDate] = useState("");
  const [closingDate, setClosingDate] = useState("");
  const [termInputs, setTermInputs] = useState<Record<TermFieldKey, string>>(EMPTY_TERM_STATE);
  const [milestoneOverrideDates, setMilestoneOverrideDates] = useState<StringMap>({});
  const [milestoneNotes, setMilestoneNotes] = useState<StringMap>({});
  const [milestoneActualDates, setMilestoneActualDates] = useState<StringMap>({});
  const [showTermOverrides, setShowTermOverrides] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isSavingDates, setIsSavingDates] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isConfirmingHighStakes, setIsConfirmingHighStakes] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [savingOverrideKey, setSavingOverrideKey] = useState<string | null>(null);
  const [savingStatusKey, setSavingStatusKey] = useState<string | null>(null);
  const [parties, setParties] = useState<ContractParty[]>([]);
  const [notifyUserIds, setNotifyUserIds] = useState<string[]>([]);

  const { data: contract, isLoading, refetch } = useQuery<Contract | null>({
    queryKey: ["contract", contractId],
    queryFn: async () => {
      if (!contractId) return null;
      return await contractService.getContract(contractId);
    },
    enabled: !!contractId,
    refetchInterval: pollingInterval,
  });

  useEffect(() => {
    if (contract?.status === "Extracting") {
      setPollingInterval(2000);
    } else {
      setPollingInterval(false);
    }
  }, [contract?.status]);

  useEffect(() => {
    if (!contract) return;

    const blankAcceptance = shouldBlankForConfidence(
      contract.anchors?.acceptanceConfidence,
      contract.anchors?.acceptanceSourceSnippet
    );
    const blankClosing = shouldBlankForConfidence(
      contract.anchors?.closingConfidence,
      contract.anchors?.closingSourceSnippet
    );

    setAcceptanceDate(
      blankAcceptance ? "" : formatDateInputValue(contract.anchors?.acceptanceDate)
    );
    setClosingDate(blankClosing ? "" : formatDateInputValue(contract.anchors?.closingDate));
    setTermInputs(buildInitialTermState(contract));
    setParties(contract.parties ?? []);
    setNotifyUserIds(contract.notifyUserIds ?? []);

    const nextOverrideDates: StringMap = {};
    const nextNotes: StringMap = {};
    const nextActualDates: StringMap = {};

    for (const milestone of contract.milestones ?? []) {
      const blankOverride = shouldBlankForConfidence(
        milestone.explicitConfidence,
        milestone.sourceSnippet || milestone.explicitSourceClause
      );
      nextOverrideDates[milestone.key] = blankOverride
        ? ""
        : formatDateInputValue(milestone.explicitDate);
      nextNotes[milestone.key] = milestone.notes ?? "";
      nextActualDates[milestone.key] = formatDateInputValue(milestone.actualCompletionDate);
    }

    setMilestoneOverrideDates(nextOverrideDates);
    setMilestoneNotes(nextNotes);
    setMilestoneActualDates(nextActualDates);
  }, [contract]);

  const sortedMilestones = useMemo(() => {
    if (!contract?.milestones?.length) return [];
    return [...contract.milestones].sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return aTime - bTime;
    });
  }, [contract?.milestones]);

  const canEditDates = ["PendingConfirmation", "Confirmed", "ExtractionFailed"].includes(
    contract?.status ?? ""
  );

  const handleUploadContract = async () => {
    if (!contractId || isUploading) return;

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setIsUploading(true);
      const uploadedContract = await contractService.uploadContractDocument(
        contractId,
        file.uri,
        file.name,
        file.mimeType || "application/octet-stream"
      );

      if (uploadedContract) {
        Toast.show({
          type: "success",
          text1: "Contract uploaded",
          text2: "Extraction started in the background.",
        });
        refetch();
      } else {
        Toast.show({
          type: "error",
          text1: "Upload failed",
          text2: "Could not upload contract document.",
        });
      }
    } catch (error: any) {
      console.error("[ContractManager] Upload contract error:", error);
      Toast.show({
        type: "error",
        text1: "Upload failed",
        text2: error?.message || "Could not upload contract document.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRetryExtraction = async () => {
    if (!contractId || isRetrying) return;
    try {
      setIsRetrying(true);
      await contractService.retryContractExtraction(contractId);
      Toast.show({
        type: "success",
        text1: "Retry initiated",
        text2: "Re-extracting contract dates...",
      });
      refetch();
    } catch (error: any) {
      console.error("[ContractManager] Retry extraction error:", error);
      Toast.show({
        type: "error",
        text1: "Retry failed",
        text2: error?.message || "Could not re-extract contract dates.",
      });
    } finally {
      setIsRetrying(false);
    }
  };

  const handleSaveDates = async () => {
    if (!contractId || !contract) return;

    const existingAcceptance = formatDateInputValue(contract.anchors?.acceptanceDate);

    if (!acceptanceDate) {
      Toast.show({
        type: "error",
        text1: "Acceptance date required",
        text2: "Add the acceptance date before saving contract dates.",
      });
      return;
    }

    const hasMissingEmails = parties.some((party) => !party.email || !party.email.trim());
    if (hasMissingEmails) {
      Toast.show({
        type: "error",
        text1: "Email required for all contacts",
        text2: "Please add an email to all contract parties or remove incomplete contacts.",
      });
      return;
    }

    const contractTerms: Record<string, number> = {};
    for (const field of CONTRACT_TERM_FIELDS) {
      const raw = termInputs[field.key]?.trim();
      if (!raw) continue;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) {
        Toast.show({
          type: "error",
          text1: "Invalid term override",
          text2: `${field.label} must be a valid number.`,
        });
        return;
      }
      contractTerms[field.key] = parsed;
    }

    const existingClosing = formatDateInputValue(contract.anchors?.closingDate);
    const hasClosingDate = !!(closingDate || existingClosing);
    const willHaveContractLength =
      !!contractTerms.contractLengthDays || !!contract?.contractTerms?.contractLengthDays;

    if (!hasClosingDate && !willHaveContractLength) {
      Toast.show({
        type: "error",
        text1: "Closing date or contract length required",
        text2:
          "Add a closing date, or set contract length (days) so the backend can derive closing from acceptance.",
      });
      return;
    }

    const input: Record<string, any> = {};

    if (!existingAcceptance || acceptanceDate !== existingAcceptance) {
      input.acceptanceDate = acceptanceDate;
    }

    if (closingDate && closingDate !== existingClosing) {
      input.closingDate = closingDate;
    }

    if (Object.keys(contractTerms).length > 0) {
      input.contractTerms = contractTerms;
    }

    const sanitizedParties = parties.map((p) => ({
      role: p.role,
      name: p.name,
      email: p.email,
      ...(p.otherRoleLabel ? { otherRoleLabel: p.otherRoleLabel } : {}),
      ...(p.phone ? { phone: p.phone } : {}),
      ...(p.sourceClause ? { sourceClause: p.sourceClause } : {}),
    }));

    input.parties = sanitizedParties;
    input.notifyUserIds = notifyUserIds;

    if (
      Object.keys(input).length === 2 &&
      !existingAcceptance &&
      JSON.stringify(contract.parties ?? []) === JSON.stringify(sanitizedParties) &&
      JSON.stringify(contract.notifyUserIds ?? []) === JSON.stringify(notifyUserIds)
    ) {
      Toast.show({
        type: "info",
        text1: "No changes to save",
        text2: "Update dates, contacts, or notification users first.",
      });
      return;
    }

    try {
      setIsSavingDates(true);
      await contractService.updateContractDates(contractId, input);
      Toast.show({
        type: "success",
        text1: "Contract dates updated",
        text2:
          contract.status === "ExtractionFailed"
            ? "Timeline rebuilt from your manual entries."
            : "Latest backend schedule loaded.",
      });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not save dates",
        text2: error?.message || "Please try again.",
      });
    } finally {
      setIsSavingDates(false);
    }
  };

  const handleConfirmHighStakes = async (key: "financing" | "closing") => {
    if (!contractId || isConfirmingHighStakes) return;
    try {
      setIsConfirmingHighStakes(key);
      const updated = await contractService.confirmHighStakesDate(contractId, key);
      const confirmed = !!updated?.confirmation?.highStakes?.[key];
      if (!confirmed) {
        throw new Error("Confirmation did not persist. Please try again.");
      }
      queryClient.setQueryData<Contract | null>(["contract", contractId], (prev) => {
        if (!prev || !updated) return updated ?? prev;
        return {
          ...prev,
          ...updated,
          confirmation: {
            ...prev.confirmation,
            ...updated.confirmation,
            highStakes: {
              ...prev.confirmation?.highStakes,
              ...updated.confirmation?.highStakes,
            },
          },
        };
      });
      Toast.show({
        type: "success",
        text1: key === "financing" ? "Financing confirmed" : "Closing confirmed",
        text2: "High-stakes date recorded.",
      });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not confirm",
        text2: error?.message || "Please save dates first, then try again.",
      });
    } finally {
      setIsConfirmingHighStakes(null);
    }
  };

  const handleConfirmDates = async () => {
    if (!contractId || isConfirming) return;

    const hasMissingEmails = parties.some((party) => !party.email || !party.email.trim());
    if (hasMissingEmails) {
      Toast.show({
        type: "error",
        text1: "Email required for all contacts",
        text2: "Please add an email to all contract parties or remove incomplete contacts before confirming.",
      });
      return;
    }

    try {
      setIsConfirming(true);
      await contractService.confirmContractDates(contractId);
      Toast.show({
        type: "success",
        text1: "Dates confirmed",
        text2: "Deadline tracking has started.",
      });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Confirmation failed",
        text2: error?.message || "Confirm Financing and Closing first, then try again.",
      });
    } finally {
      setIsConfirming(false);
    }
  };

  const handleTermChange = (key: TermFieldKey, value: string) => {
    setTermInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveMilestoneOverride = async (milestone: Milestone) => {
    if (!contractId) return;

    const dueDate = milestoneOverrideDates[milestone.key]?.trim();
    const notes = milestoneNotes[milestone.key]?.trim();
    const hasExplicitOverride = !!milestone.explicitDate;

    if (!dueDate && hasExplicitOverride) {
      Toast.show({
        type: "error",
        text1: "Ambiguous save",
        text2:
          "This milestone has an existing explicit override. Either set a new override date or use “Use computed date” to clear it before saving notes.",
      });
      return;
    }

    try {
      setSavingOverrideKey(milestone.key);
      const edit: Record<string, any> = {
        key: milestone.key,
        notes: notes || undefined,
      };
      if (dueDate) {
        edit.dueDate = dueDate;
      }
      await contractService.updateContractDates(contractId, {
        milestoneEdits: [edit],
      });
      Toast.show({
        type: "success",
        text1: "Milestone updated",
        text2: dueDate
          ? `${milestone.label} now uses the override date.`
          : `${milestone.label} notes saved.`,
      });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not save override",
        text2: error?.message || "Please try again.",
      });
    } finally {
      setSavingOverrideKey(null);
    }
  };

  const handleClearMilestoneOverride = async (milestone: Milestone) => {
    if (!contractId) return;

    try {
      setSavingOverrideKey(milestone.key);
      await contractService.updateContractDates(contractId, {
        milestoneEdits: [
          {
            key: milestone.key,
            clearOverride: true,
            notes: milestoneNotes[milestone.key]?.trim() || undefined,
          },
        ],
      });
      Toast.show({
        type: "success",
        text1: "Override cleared",
        text2: `${milestone.label} is back on the computed schedule.`,
      });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not clear override",
        text2: error?.message || "Please try again.",
      });
    } finally {
      setSavingOverrideKey(null);
    }
  };

  const handleUpdateMilestoneStatus = async (
    milestone: Milestone,
    status: MilestoneStatusKey
  ) => {
    if (!contractId) return;

    const actualCompletionDate = milestoneActualDates[milestone.key]?.trim();
    if (
      milestone.key === "inspection_completed" &&
      status !== "Pending" &&
      !actualCompletionDate
    ) {
      Toast.show({
        type: "error",
        text1: "Completion date required",
        text2:
          "Inspection completion needs an actual date so downstream deadlines can recompute.",
      });
      return;
    }

    try {
      setSavingStatusKey(`${milestone.key}:${status}`);
      await contractService.updateMilestoneStatus(contractId, {
        milestoneKey: milestone.key,
        status,
        ...(status !== "Pending" && actualCompletionDate
          ? { actualCompletionDate }
          : {}),
      });
      Toast.show({
        type: "success",
        text1: "Milestone updated",
        text2: `${milestone.label} marked ${status.toLowerCase()}.`,
      });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not update milestone",
        text2: error?.message || "Please try again.",
      });
    } finally {
      setSavingStatusKey(null);
    }
  };

  const handleCancelContract = () => {
    if (!contractId || isCancelling) return;

    Alert.alert(
      "Cancel this contract?",
      "This will stop milestone tracking and reminders for everyone on the contract.",
      [
        { text: "Keep contract", style: "cancel" },
        {
          text: "Cancel contract",
          style: "destructive",
          onPress: async () => {
            try {
              setIsCancelling(true);
              await contractService.cancelContract(contractId);
              Toast.show({
                type: "success",
                text1: "Contract cancelled",
                text2: "Tracking has been stopped.",
              });
              await refetch();
            } catch (error: any) {
              Toast.show({
                type: "error",
                text1: "Could not cancel contract",
                text2: error?.message || "Please try again.",
              });
            } finally {
              setIsCancelling(false);
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#000" />
      </View>
    );
  }

  if (!contract) {
    return (
      <View className="flex-1 items-center justify-center bg-white p-6">
        <CustomText className="text-center text-muted mb-4">
          Contract not found
        </CustomText>
        <CustomButton label="Go Back" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <ContractHeader topInset={top} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottom + 24 }}
      >
        <View className="px-5 mt-6">
          <ContractStatusBanner status={contract.status} persona={contract.persona} />

          <CollapsibleSection
            title="Contract Document"
            subtitle={
              contract.document
                ? "Uploaded · Tap to view or replace"
                : "No document uploaded yet"
            }
            defaultOpen={true}
          >
            {!!contract.document && (
              <ContractDocumentCard
                document={contract.document}
                onReplace={handleUploadContract}
                isUploading={isUploading}
              />
            )}

            <ExtractionWarningsCard warnings={contract.extraction?.warnings ?? []} />

            {contract.status === "AwaitingDocument" && (
              <AwaitingDocumentSection
                onUpload={handleUploadContract}
                isUploading={isUploading}
              />
            )}

            {contract.status === "Extracting" && <ExtractingSection />}

            {contract.status === "ExtractionFailed" && (
              <ExtractionFailedSection
                extraction={contract.extraction}
                onRetry={handleRetryExtraction}
                onReupload={handleUploadContract}
                isRetrying={isRetrying}
                isUploading={isUploading}
              />
            )}
          </CollapsibleSection>

          {canEditDates && (
            <CollapsibleSection
              title="Contract Dates & Terms"
              subtitle="Edit acceptance, closing, and timing overrides"
              defaultOpen={false}
            >
              <ConfirmDatesSection
                contract={contract}
                acceptanceDate={acceptanceDate}
                closingDate={closingDate}
                onAcceptanceChange={setAcceptanceDate}
                onClosingChange={setClosingDate}
                termInputs={termInputs}
                onTermChange={handleTermChange}
                showTermOverrides={showTermOverrides}
                onToggleTermOverrides={() => setShowTermOverrides((prev) => !prev)}
                isSavingDates={isSavingDates}
                isConfirming={isConfirming}
                isConfirmingHighStakes={isConfirmingHighStakes}
                onSaveDates={handleSaveDates}
                onConfirmHighStakes={handleConfirmHighStakes}
                onConfirmDates={handleConfirmDates}
              />
            </CollapsibleSection>
          )}

          <CollapsibleSection
            title="Contract Parties"
            subtitle={`${parties.length} contacts · Manage contract parties`}
            defaultOpen={false}
          >
            <ContractPartiesSection
              parties={parties}
              onChange={setParties}
              readonly={!canEditDates}
            />
          </CollapsibleSection>

          <CollapsibleSection
            title="Notify Users"
            subtitle={`${notifyUserIds.length} recipients · Select people for notifications`}
            defaultOpen={false}
          >
            <ContractNotifyUsersSection
              contract={contract}
              notifyUserIds={notifyUserIds}
              onChangeUserIds={setNotifyUserIds}
              readonly={!canEditDates}
            />
          </CollapsibleSection>

          {sortedMilestones.length > 0 && (
            <CollapsibleSection
              title="Timeline Milestones"
              subtitle={`${sortedMilestones.length} milestones · Tap to expand`}
              defaultOpen={false}
            >
              {sortedMilestones.map((milestone) => {
                const completionDateDraft = milestoneActualDates[milestone.key] ?? "";
                const overrideDateDraft = milestoneOverrideDates[milestone.key] ?? "";
                const noteDraft = milestoneNotes[milestone.key] ?? "";
                const isSavingOverride = savingOverrideKey === milestone.key;

                return (
                  <MilestoneCard
                    key={milestone.key}
                    milestone={milestone}
                    canEditDates={canEditDates}
                    isConfirmed={contract.status === "Confirmed"}
                    overrideDateDraft={overrideDateDraft}
                    noteDraft={noteDraft}
                    completionDateDraft={completionDateDraft}
                    isSavingOverride={isSavingOverride}
                    savingStatusKeyPrefix={savingStatusKey ?? ""}
                    onOverrideDateChange={(text) =>
                      setMilestoneOverrideDates((prev) => ({
                        ...prev,
                        [milestone.key]: text,
                      }))
                    }
                    onNoteChange={(text) =>
                      setMilestoneNotes((prev) => ({ ...prev, [milestone.key]: text }))
                    }
                    onCompletionDateChange={(text) =>
                      setMilestoneActualDates((prev) => ({
                        ...prev,
                        [milestone.key]: text,
                      }))
                    }
                    onSaveOverride={() => handleSaveMilestoneOverride(milestone)}
                    onClearOverride={() => handleClearMilestoneOverride(milestone)}
                    onUpdateStatus={(status) =>
                      handleUpdateMilestoneStatus(milestone, status)
                    }
                  />
                );
              })}
            </CollapsibleSection>
          )}

          {contract.status === "Confirmed" && (
            <CollapsibleSection
              title="Cancel Contract"
              subtitle="Stop milestone tracking for this contract"
              defaultOpen={false}
            >
              <CancelContractSection
                onCancel={handleCancelContract}
                isCancelling={isCancelling}
              />
            </CollapsibleSection>
          )}

          {contract.status === "Cancelled" && (
            <CollapsibleSection
              title="Cancellation Details"
              subtitle="Contract has been cancelled"
              defaultOpen={false}
            >
              <CancelledContractCard
                cancellationReason={contract.cancellationReason}
                cancelledAt={contract.cancelledAt}
              />
            </CollapsibleSection>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default ContractManagerScreen;
