import React from "react";
import { View, TouchableOpacity, Modal, ScrollView, Alert } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import CustomDropDownList from "@/components/input/CustomDropDownList";
import { type ContractParty } from "@/lib/services/contractService";

type ContractPartyRole =
  | "Buyer"
  | "Seller"
  | "BuyerAgent"
  | "ListingAgent"
  | "EscrowOrTitle"
  | "Lender"
  | "Attorney"
  | "Other";

interface ContractPartyModalProps {
  visible: boolean;
  party: ContractParty | null;
  editIndex: number | null;
  onSave: (party: ContractParty, editIndex: number | null) => void;
  onCancel: () => void;
}

const ROLE_LABELS: Record<ContractPartyRole, string> = {
  Buyer: "Buyer",
  Seller: "Seller",
  BuyerAgent: "Buyer's Agent",
  ListingAgent: "Listing Agent",
  EscrowOrTitle: "Escrow/Title",
  Lender: "Lender",
  Attorney: "Attorney",
  Other: "Other",
};

const ROLE_OPTIONS: ContractPartyRole[] = [
  "Buyer",
  "Seller",
  "BuyerAgent",
  "ListingAgent",
  "EscrowOrTitle",
  "Lender",
  "Attorney",
  "Other",
];

const ContractPartyModal: React.FC<ContractPartyModalProps> = ({
  visible,
  party,
  editIndex,
  onSave,
  onCancel,
}) => {
  const [editingParty, setEditingParty] = React.useState<ContractParty | null>(party);

  React.useEffect(() => {
    // AI-extracted parties may omit name/email (null/undefined) — normalize so inputs and .trim() stay safe.
    setEditingParty(
      party
        ? {
            ...party,
            name: party.name ?? "",
            email: party.email ?? "",
            phone: party.phone ?? "",
          }
        : null,
    );
  }, [party]);

  const handleSave = () => {
    if (!editingParty) return;

    const name = (editingParty.name ?? "").trim();
    const email = (editingParty.email ?? "").trim();
    const phone = (editingParty.phone ?? "").trim();

    if (!name) {
      Alert.alert("Name required", "Please enter a name for this contact.");
      return;
    }

    if (!email) {
      Alert.alert("Email required", "Please enter an email address for this contact.");
      return;
    }

    const partyToSave: ContractParty = {
      role: editingParty.role,
      name,
      email,
      ...(editingParty.role === "Other" && editingParty.otherRoleLabel?.trim()
        ? { otherRoleLabel: editingParty.otherRoleLabel.trim() }
        : {}),
      ...(phone ? { phone } : {}),
      ...(editingParty.sourceClause?.trim() ? { sourceClause: editingParty.sourceClause.trim() } : {}),
    };

    onSave(partyToSave, editIndex);
  };

  if (!editingParty) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-2xl p-5 flex-1 max-h-[85%]">
          <View className="flex-row items-center justify-between mb-4">
            <CustomText className="text-lg font-semibold text-gray-900">
              {editIndex !== null ? "Edit Contact" : "Add Contact"}
            </CustomText>
            <TouchableOpacity onPress={onCancel}>
              <CustomText className="text-blue-600 font-medium">Cancel</CustomText>
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1" showsVerticalScrollIndicator={false} nestedScrollEnabled={true}>
            <View className="mb-4">
              <CustomDropDownList
                label="Role"
                value={editingParty.role}
                options={ROLE_OPTIONS.map((r) => ({ label: ROLE_LABELS[r], value: r }))}
                onSelect={(role) =>
                  setEditingParty((prev) => (prev ? { ...prev, role } : null))
                }
              />
            </View>

            {editingParty.role === "Other" && (
              <View className="mb-4">
                <CustomInput
                  label="Other Role Label"
                  placeholder="e.g. Home Inspector"
                  value={editingParty.otherRoleLabel || ""}
                  onChangeText={(text) =>
                    setEditingParty((prev) => (prev ? { ...prev, otherRoleLabel: text } : null))
                  }
                />
              </View>
            )}

            <View className="mb-4">
              <CustomInput
                label="Name"
                showStar
                type="text"
                placeholder="Full name"
                value={editingParty.name ?? ""}
                onChangeText={(text) =>
                  setEditingParty((prev) => (prev ? { ...prev, name: text } : null))
                }
              />
            </View>

            <View className="mb-4">
              <CustomInput
                label="Email"
                showStar
                type="email"
                placeholder="email@example.com"
                value={editingParty.email ?? ""}
                onChangeText={(text) =>
                  setEditingParty((prev) => (prev ? { ...prev, email: text } : null))
                }
                autoCapitalize="none"
              />
            </View>

            <View className="mb-4">
              <CustomInput
                label="Phone"
                type="phone"
                placeholder="(555) 123-4567"
                value={editingParty.phone ?? ""}
                onChangeText={(text) =>
                  setEditingParty((prev) => (prev ? { ...prev, phone: text } : null))
                }
              />
            </View>
          </ScrollView>

          <CustomButton
            label={editIndex !== null ? "Save Changes" : "Add Contact"}
            onPress={handleSave}
            className="mt-4"
          />
        </View>
      </View>
    </Modal>
  );
};

export default ContractPartyModal;
