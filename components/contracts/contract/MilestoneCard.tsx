import React from "react";
import { View } from "react-native";
import { AlertTriangle, XCircle } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomDateInput from "@/components/input/CustomDateInput";
import CustomInput from "@/components/input/CustomInput";
import StatusActionButton from "./StatusActionButton";
import { formatDateLabel } from "./contractUtils";
import type { Milestone } from "@/lib/services/contractService";
import { cn } from "@/utils/cn";

type MilestoneStatusKey = "Pending" | "Completed" | "Waived";

type Props = {
  milestone: Milestone;
  canEditDates: boolean;
  isConfirmed: boolean;
  overrideDateDraft: string;
  noteDraft: string;
  completionDateDraft: string;
  isSavingOverride: boolean;
  savingStatusKeyPrefix: string;
  onOverrideDateChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onCompletionDateChange: (v: string) => void;
  onSaveOverride: () => void;
  onClearOverride: () => void;
  onUpdateStatus: (status: MilestoneStatusKey) => void;
};

const getBorderClass = (m: Milestone) => {
  if (m.isBreached) return "border-red-200 bg-red-50";
  if (m.isCompressed) return "border-amber-200 bg-amber-50";
  return "border-gray-200 bg-white";
};

const MilestoneCard = ({
  milestone,
  canEditDates,
  isConfirmed,
  overrideDateDraft,
  noteDraft,
  completionDateDraft,
  isSavingOverride,
  savingStatusKeyPrefix,
  onOverrideDateChange,
  onNoteChange,
  onCompletionDateChange,
  onSaveOverride,
  onClearOverride,
  onUpdateStatus,
}: Props) => {
  const statuses: Array<{ label: string; status: MilestoneStatusKey; variant?: "secondary" | "danger" }> = [
    { label: "Completed", status: "Completed" },
    { label: "Waived", status: "Waived", variant: "secondary" },
    { label: "Pending", status: "Pending", variant: "danger" },
  ];

  return (
    <View
      key={milestone.key}
      className={cn("mb-4 p-4 border rounded-2xl", getBorderClass(milestone))}
    >
      <View className="flex-row justify-between items-start mb-2 gap-3">
        <View className="flex-1">
          <CustomText className="font-bold" size={16}>
            {milestone.label}
          </CustomText>
          <CustomText className="text-gray-500 mt-1" size={12}>
            {milestone.key}
          </CustomText>
        </View>

        <View className="flex-row items-center gap-2">
          {milestone.isCompressed && !milestone.isBreached && (
            <AlertTriangle size={16} color="#f59e0b" />
          )}
          {milestone.isBreached && <XCircle size={16} color="#ef4444" />}
        </View>
      </View>

      <CustomText className="text-gray-800 font-semibold" size={15}>
        Due: {formatDateLabel(milestone.dueDate)}
      </CustomText>
      {!!milestone.derivation && (
        <CustomText className="text-gray-600 mt-1" size={12}>
          {milestone.derivation}
        </CustomText>
      )}
      <CustomText className="text-gray-500 mt-1" size={12}>
        Status: {milestone.status}
        {milestone.actualCompletionDate
          ? ` · Actual: ${formatDateLabel(milestone.actualCompletionDate)}`
          : ""}
      </CustomText>

      {milestone.discrepancyFlag && (
        <View className="mt-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
          <CustomText className="font-semibold text-blue-900" size={13}>
            Explicit date differs from the backend default
          </CustomText>
          <CustomText className="text-blue-800 mt-1" size={12}>
            Showing: {formatDateLabel(milestone.dueDate)}
          </CustomText>
          <CustomText className="text-blue-800 mt-1" size={12}>
            Computed default: {formatDateLabel(milestone.computedDefaultDate)}
          </CustomText>
          {!!milestone.discrepancyNote && (
            <CustomText className="text-primary mt-2" size={12}>
              {milestone.discrepancyNote}
            </CustomText>
          )}
        </View>
      )}

      {!!(milestone.sourceSnippet || milestone.explicitSourceClause) && (
        <View
          className={cn(
            "mt-3 p-3 rounded-xl border",
            milestone.explicitConfidence === "low"
              ? "bg-amber-50 border-amber-200"
              : "bg-gray-50 border-gray-200"
          )}
        >
          <CustomText className="font-semibold text-gray-900" size={12}>
            Contract snippet
            {milestone.sourcePage ? ` (p. ${milestone.sourcePage})` : ""}
          </CustomText>
          <CustomText className="text-gray-700 mt-1" size={12}>
            “{milestone.sourceSnippet || milestone.explicitSourceClause}”
          </CustomText>
          {!!milestone.explicitConfidence && (
            <CustomText className="text-gray-500 mt-1" size={11}>
              Confidence: {milestone.explicitConfidence}
            </CustomText>
          )}
          {!!milestone.extractedTerm?.count && (
            <CustomText className="text-gray-500 mt-1" size={11}>
              Term: {milestone.extractedTerm.count} {milestone.extractedTerm.dayType ?? "calendar"}{" "}
              days
              {milestone.extractedTerm.cutoffTime
                ? ` · cutoff ${milestone.extractedTerm.cutoffTime}`
                : ""}
            </CustomText>
          )}
          {!!milestone.ruleApplied && (
            <CustomText className="text-gray-400 mt-1" size={10}>
              Rule: {milestone.ruleApplied}
            </CustomText>
          )}
        </View>
      )}

      {(milestone.isCompressed || milestone.isBreached || milestone.bufferDays !== undefined) && (
        <View className="mt-3">
          {milestone.bufferDays !== undefined && (
            <CustomText
              className={cn(
                "text-sm",
                milestone.bufferDays < 0 ? "text-red-700" : "text-amber-700"
              )}
              size={12}
            >
              Buffer days: {milestone.bufferDays}
            </CustomText>
          )}
          {milestone.dependsOnActual && (
            <CustomText className="text-gray-500 mt-1" size={11}>
              This due date is currently anchored to an actual completion date upstream.
            </CustomText>
          )}
        </View>
      )}

      {!!milestone.changeHistory?.length && (
        <View className="mt-4 p-3 rounded-xl border border-gray-200 bg-gray-50">
          <CustomText className="font-semibold text-gray-900 mb-2" size={12}>
            Change history
          </CustomText>
          {milestone.changeHistory.map((entry, index) => (
            <View key={`${milestone.key}-history-${index}`} className={cn(index !== 0 && "mt-2")}>
              <CustomText className="text-gray-700" size={12}>
                {formatDateLabel(entry.at)} · {entry.reason}
              </CustomText>
              <CustomText className="text-gray-500 mt-1" size={11}>
                {formatDateLabel(entry.previousDueDate)} → {formatDateLabel(entry.newDueDate)}
              </CustomText>
            </View>
          ))}
        </View>
      )}

      {canEditDates && (
        <View className="mt-4 border-t border-gray-200 pt-4">
          <CustomText className="font-semibold mb-3" size={14}>
            Manual due date override
          </CustomText>
          <CustomDateInput
            label="Override due date"
            value={overrideDateDraft}
            onChangeText={onOverrideDateChange}
          />
          <View className="mt-3">
            <CustomInput
              label="Notes"
              value={noteDraft}
              onChangeText={onNoteChange}
              placeholder="Optional note for the override or milestone"
              hideIcon
            />
          </View>
          {milestone.explicitDate && (
            <CustomText className="text-gray-500 mt-3" size={11}>
              This milestone currently has an explicit override date set (source).
            </CustomText>
          )}
          <View className="flex-row gap-3 mt-3">
            <StatusActionButton
              label={overrideDateDraft ? "Save override" : "Save notes"}
              onPress={onSaveOverride}
              loading={isSavingOverride}
            />
            <StatusActionButton
              label="Use computed date"
              variant="secondary"
              onPress={onClearOverride}
              loading={isSavingOverride}
            />
          </View>
        </View>
      )}

      {isConfirmed && (
        <View className="mt-4 border-t border-gray-200 pt-4">
          <CustomText className="font-semibold mb-3" size={14}>
            Milestone status
          </CustomText>
          <CustomDateInput
            label="Actual completion date"
            value={completionDateDraft}
            onChangeText={onCompletionDateChange}
          />
          <CustomText className="text-gray-400 mt-2" size={11}>
            For dependency milestones like inspection completion, adding the actual date lets the backend recompute downstream deadlines.
          </CustomText>
          <View className="flex-row gap-3 mt-3">
            {statuses.map((opt) => (
              <StatusActionButton
                key={opt.status}
                label={opt.label}
                variant={opt.variant}
                onPress={() => onUpdateStatus(opt.status)}
                loading={savingStatusKeyPrefix === `${milestone.key}:${opt.status}`}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

export default MilestoneCard;
export type { MilestoneStatusKey };
