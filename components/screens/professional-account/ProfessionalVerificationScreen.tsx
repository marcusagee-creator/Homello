import { useState } from "react";
import { Pressable, ScrollView, View, ActivityIndicator } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useSegments, type Href } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import { useMutation, useQuery } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { FileText, ShieldCheck, Trash2 } from "lucide-react-native";
import useInsets from "@/hooks/useInsets";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import BackIcon from "@/assets/icons/BackIcon";
import client from "@/lib/ApolloClient";
import {
  addProfessionalDocumentMutation,
  removeProfessionalDocumentMutation,
  submitProfessionalApplicationMutation,
  userProfessionalDetailsQuery,
} from "@/lib/graphql/professionalMutations";
import { Role } from "@/lib/graphql/graphql.schema";
import { useAuthStore } from "@/store/useAuthStore";
import { getOnboardingNext, getOnboardingPrev } from "@/utils/onboarding";
import { getPrimaryRole } from "@/utils/permissions/auth-abac";
import {
  PROFESSIONAL_ROLE_COPY,
  getProfessionalLicenses,
  toLicenseInputs,
  toServiceAreaInputs,
  type ProfessionalAccountRole,
} from "@/utils/professional-application";
import { APP_AUTH_DEFAULT_PATH } from "@/utils/config";

type Props = {
  mode?: "onboarding" | "standalone";
};

async function uploadProfessionalFile(uri: string, name: string) {
  const token = useAuthStore.getState().token;
  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.replace(
    "/graphql",
    "/upload/user-document",
  );
  if (!apiUrl) throw new Error("API URL not configured");

  const formData = new FormData();
  // @ts-ignore
  formData.append("file", {
    uri,
    name,
    type: name.toLowerCase().endsWith(".pdf")
      ? "application/pdf"
      : "application/octet-stream",
  });

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
  if (!response.ok) {
    throw new Error("Upload failed");
  }
  const result = await response.json();
  const document = result.document ?? result;
  const url = document.url;
  const publicId = document.publicId || document.key;
  if (!url || !publicId) {
    throw new Error("Upload response missing url or publicId");
  }
  return { url, publicId };
}

const ProfessionalVerificationScreen = ({ mode = "onboarding" }: Props) => {
  const { top, bottom } = useInsets();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);
  const role = (getPrimaryRole(user?.roles) || Role.Agent) as ProfessionalAccountRole;
  const copy = PROFESSIONAL_ROLE_COPY[role] || PROFESSIONAL_ROLE_COPY[Role.Agent];
  const [uploading, setUploading] = useState(false);

  const { data: existing, refetch } = useQuery({
    queryKey: ["user-professional-details"],
    queryFn: async () => {
      const result: any = await client.query({
        query: userProfessionalDetailsQuery,
        fetchPolicy: "network-only",
      });
      return result.data?.userProfessionalDetails?.[0] || {};
    },
  });

  const documents = existing?.supportingDocuments || [];

  const addDocMutation = useMutation({
    mutationFn: async (input: {
      url: string;
      publicId: string;
      type: string;
    }) => {
      const result: any = await client.mutate({
        mutation: addProfessionalDocumentMutation,
        variables: { input },
      });
      if (result.errors) throw new Error(result.errors[0].message);
      return result.data.addProfessionalDocument;
    },
    onSuccess: (data) => {
      updateUserStore({
        userDetails: {
          ...user?.userDetails,
          professionalDetails: data.professionalDetails,
        },
      });
      refetch();
    },
  });

  const removeDocMutation = useMutation({
    mutationFn: async (publicId: string) => {
      const result: any = await client.mutate({
        mutation: removeProfessionalDocumentMutation,
        variables: { publicId },
      });
      if (result.errors) throw new Error(result.errors[0].message);
      return result.data.removeProfessionalDocument;
    },
    onSuccess: (data) => {
      updateUserStore({
        userDetails: {
          ...user?.userDetails,
          professionalDetails: data.professionalDetails,
        },
      });
      refetch();
    },
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const licenses = toLicenseInputs(getProfessionalLicenses(existing));
      const result: any = await client.mutate({
        mutation: submitProfessionalApplicationMutation,
        variables: {
          input: {
            professionalType: existing?.professionalType || role,
            businessName: existing?.businessName,
            brokerageOrCompany: existing?.brokerageOrCompany || existing?.businessName,
            specialties: existing?.specialties || [],
            yearsOfExperience: existing?.yearsOfExperience,
            licenses,
            realEstateLicenseIds: licenses,
            mlsIds: toLicenseInputs(existing?.mlsIds),
            serviceAreaLocation: toServiceAreaInputs(existing?.serviceAreaLocation),
          },
        },
      });
      if (result.errors) throw new Error(result.errors[0].message);
      return result.data.submitProfessionalApplication;
    },
    onSuccess: (data) => {
      updateUserStore({
        userDetails: {
          ...user?.userDetails,
          professionalDetails: data.professionalDetails,
        },
      });
      if (mode === "standalone") {
        Toast.show({
          type: "success",
          text1: "Application submitted",
          text2: "We’ll notify you after an admin reviews your credentials.",
        });
        router.replace("/(tabs)/profile");
        return;
      }
      const next = getOnboardingNext(role, currentPath);
      if (next) router.replace(next as unknown as Href);
      else router.replace(APP_AUTH_DEFAULT_PATH as unknown as Href);
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Could not submit",
        text2: error.message || "Please complete required details first.",
      });
    },
  });

  const handleUpload = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets?.[0]) return;
      const file = picked.assets[0];
      setUploading(true);
      const uploaded = await uploadProfessionalFile(
        file.uri,
        file.name || "license-document",
      );
      await addDocMutation.mutateAsync({
        url: uploaded.url,
        publicId: uploaded.publicId,
        type: "license",
      });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Upload failed",
        text2: error.message || "Please try a PDF or image.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleBack = () => {
    if (mode === "standalone") {
      router.back();
      return;
    }
    const prev = getOnboardingPrev(role, currentPath);
    if (prev) router.replace(prev as unknown as Href);
    else router.back();
  };

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: top + 10 }}>
      <StatusBar style="dark" />
      <View className="px-5 flex-row items-center mb-4">
        <Pressable
          onPress={handleBack}
          className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
        >
          <BackIcon />
        </Pressable>
        <CustomText size={14} className="ml-3 tracking-tight">
          {mode === "onboarding" ? "Step 7 of 8" : "Verify credentials"}
        </CustomText>
      </View>

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: bottom + 24 }}
      >
        <CustomText size={26} className="font-bold tracking-tight">
          Verify your {copy.title.toLowerCase()}
        </CustomText>
        <CustomText size={14} className="text-black/60 mt-2">
          Upload a license, insurance, or NMLS document. An admin will review
          this before your profile is shown to clients.
        </CustomText>

        <View className="mt-6 rounded-[16px] bg-[#F4F6FB] p-4 flex-row gap-3">
          <ShieldCheck size={20} color="#0039FF" />
          <CustomText size={13} className="flex-1 text-black/70">
            Homello uses a manual review process. You can still browse the app
            while verification is pending.
          </CustomText>
        </View>

        <Pressable
          onPress={handleUpload}
          disabled={uploading}
          className="mt-6 border border-dashed border-primary/40 rounded-[20px] p-5 items-center"
        >
          {uploading ? (
            <ActivityIndicator color="#0039FF" />
          ) : (
            <>
              <FileText size={28} color="#0039FF" />
              <CustomText className="mt-2 font-semibold text-primary" size={14}>
                Upload license or business document
              </CustomText>
              <CustomText size={12} className="text-black/50 mt-1">
                PDF or image, one file at a time
              </CustomText>
            </>
          )}
        </Pressable>

        <View className="mt-4 gap-2">
          {documents.map((doc: any) => (
            <View
              key={doc.publicId}
              className="border border-black/10 rounded-[16px] px-4 py-3 flex-row items-center justify-between"
            >
              <View className="flex-1 pr-3">
                <CustomText size={13} className="font-semibold">
                  {doc.type === "license" ? copy.licenseLabel : doc.type}
                </CustomText>
                <CustomText size={11} className="text-black/45 mt-0.5">
                  {doc.publicId}
                </CustomText>
              </View>
              <Pressable
                onPress={() => removeDocMutation.mutate(doc.publicId)}
                disabled={removeDocMutation.isPending}
              >
                <Trash2 size={18} color="#9CA3AF" />
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      <View className="px-5" style={{ paddingBottom: bottom + 16 }}>
        <CustomButton
          label="Submit for review"
          onPress={() => submitMutation.mutate()}
          loading={submitMutation.isPending}
        />
      </View>
    </View>
  );
};

export default ProfessionalVerificationScreen;
