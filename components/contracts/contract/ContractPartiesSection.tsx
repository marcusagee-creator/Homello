import React, { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import CustomText from "@/components/text/CustomText";
import { type ContractParty } from "@/lib/services/contractService";
import ContractPartyModal from "./ContractPartyModal";

type ContractPartyRole =
  | "Buyer"
  | "Seller"
  | "BuyerAgent"
  | "ListingAgent"
  | "EscrowOrTitle"
  | "Lender"
  | "Attorney"
  | "Other";

interface ContractPartiesSectionProps {
  parties: ContractParty[];
  onChange: (parties: ContractParty[]) => void;
  readonly?: boolean;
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

const ContractPartiesSection: React.FC<ContractPartiesSectionProps> = ({
  parties,
  onChange,
  readonly = false,
}) => {
  const [editingParty, setEditingParty] = useState<ContractParty | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  const handleAddParty = () => {
    setEditingParty({
      role: "Other",
      name: "",
      email: "",
      phone: "",
    });
    setEditIndex(null);
    setShowEditor(true);
  };

  const handleEditParty = (index: number) => {
    setEditingParty({ ...parties[index] });
    setEditIndex(index);
    setShowEditor(true);
  };

  const handleDeleteParty = (index: number) => {
    Alert.alert(
      "Remove contact?",
      "This will remove the contact from the contract parties list.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            const newParties = parties.filter((_, i) => i !== index);
            onChange(newParties);
          },
        },
      ]
    );
  };

  const handleSaveParty = (party: ContractParty, index: number | null) => {
    const newParties = [...parties];
    if (index !== null) {
      newParties[index] = party;
    } else {
      newParties.push(party);
    }
    onChange(newParties);
    setShowEditor(false);
    setEditingParty(null);
    setEditIndex(null);
  };

  const handleCancelModal = () => {
    setShowEditor(false);
    setEditingParty(null);
    setEditIndex(null);
  };

  const hasMissingEmails = parties.some((party) => !party.email || !party.email.trim());

  return (
    <View className="mb-4">
      <View className="flex-row items-center justify-between mb-3">
        <CustomText size={16} className=" font-semibold text-gray-900">
          Contract Parties
        </CustomText>
        {!readonly && (
          <TouchableOpacity onPress={handleAddParty}>
            <CustomText size={16} className=" font-medium text-blue-600">Add Contact</CustomText>
          </TouchableOpacity>
        )}
      </View>

      {hasMissingEmails && (
        <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
          <CustomText size={14} className=" font-medium text-red-700">
            Email required — add email or remove contact
          </CustomText>
        </View>
      )}

      {parties.length === 0 ? (
        <View className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <CustomText size={16} className=" text-gray-500 text-center">
            No contacts added yet
          </CustomText>
        </View>
      ) : (
        <View className="space-y-2">
          {parties.map((party, index) => {
            const displayRole =
              party.role === "Other" && party.otherRoleLabel
                ? party.otherRoleLabel
                : ROLE_LABELS[party.role as ContractPartyRole] || party.role;
            const isMissingEmail = !party.email || !party.email.trim();

            return (
              <View
                key={index}
                className={`bg-white border rounded-lg p-3 ${
                  isMissingEmail ? "border-red-300 bg-red-50" : "border-gray-200"
                }`}
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 mb-1 flex-wrap">
                      <View className="bg-blue-100 px-2 py-0.5 rounded">
                        <CustomText size={14} className=" font-medium text-primary">
                          {displayRole}
                        </CustomText>
                      </View>
                      {isMissingEmail && (
                        <View className="bg-red-100 px-2 py-0.5 rounded">
                          <CustomText size={14} className=" font-medium text-red-700">
                            Email required
                          </CustomText>
                        </View>
                      )}
                    </View>
                    <CustomText size={16} className=" font-medium text-gray-900 mb-0.5">
                      {party.name || "Unnamed"}
                    </CustomText>
                    {party.email && (
                      <CustomText size={14} className=" text-gray-600 mb-0.5">
                        {party.email}
                      </CustomText>
                    )}
                    {party.phone && (
                      <CustomText size={14} className=" text-gray-600">{party.phone}</CustomText>
                    )}
                  </View>
                  {!readonly && (
                    <View className="flex-row gap-2">
                      <TouchableOpacity onPress={() => handleEditParty(index)}>
                        <CustomText size={14} className=" font-medium text-blue-600">Edit</CustomText>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteParty(index)}>
                        <CustomText size={14} className=" font-medium text-red-600">Remove</CustomText>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      )}

      <ContractPartyModal
        visible={showEditor}
        party={editingParty}
        editIndex={editIndex}
        onSave={handleSaveParty}
        onCancel={handleCancelModal}
      />
    </View>
  );
};

export default ContractPartiesSection;
