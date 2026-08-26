import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  View,
  Pressable,
  Image,
  ActivityIndicator,
  TextInput,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Bed, Bath, Move } from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { BlurView } from "expo-blur";
import { propertyService } from "@/lib/services/propertyService";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import uuid from "react-native-uuid";
import {
  inspectionService,
  CreateInspectionInput,
} from "@/lib/services/inspectionService";
import { toast } from "@/utils/toast";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import ReportSectionCard, {
  type ReportStatusOption,
  type ReportSection,
} from "@/components/screens/inspection/components/ReportSectionCard";
import InspectionFilesSection from "@/components/screens/inspection/components/InspectionFilesSection";


const InspectionSchema = Yup.object().shape({
  inspectionNotes: Yup.string().optional(),
  inspectionFiles: Yup.array().of(
    Yup.object().shape({
      id: Yup.string().required(),
      uri: Yup.string().required(),
      name: Yup.string().required(),
      kind: Yup.string().oneOf(["image", "file"]).required(),
    }),
  ),
  mainImageId: Yup.string().nullable(),
  sectionPhotos: Yup.object(),
  sectionMainPhotoIds: Yup.object(),
  sectionStatuses: Yup.object(),
  sectionNotes: Yup.object(),
});

const InspectionReportScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [expandedSections, setExpandedSections] = useState<string[]>([
    "Roof Condition",
  ]);

  const params = useLocalSearchParams<{
    id: string;
    isMls?: string;
    inspectionId?: string;
  }>();
  const id = params.id ? (params.id as string) : "1157475396";
  const isMls = params.isMls === "true";
  const inspectionId = params.inspectionId as string | undefined;

  const reportSections: ReportSection[] = useMemo(
    () => [
      { title: "Exterior Condition", status: "success" },
      { title: "Roof Condition", status: "success" },
      { title: "Plumbing", status: "warning" },
      { title: "Electrical System", status: "success" },
      { title: "Heating and Cooling", status: "success" },
      { title: "Interior Walls and Flooring", status: "success" },
      { title: "Appliances", status: "success" },
    ],
    [],
  );

  const getSectionStatus = useCallback(
    (
      sectionTitle: string,
      sectionStatuses: Record<string, ReportStatusOption>,
    ) => sectionStatuses[sectionTitle],
    [],
  );

  const formik = useFormik({
    initialValues: {
      inspectionNotes: "",
      inspectionFiles: [] as {
        id: string;
        uri: string;
        name: string;
        kind: "image" | "file";
      }[],
      mainImageId: null as string | null,
      sectionPhotos: {} as Record<
        string,
        { id: string; uri: string; name: string }[]
      >,
      sectionMainPhotoIds: {} as Record<string, string | null>,
      sectionStatuses: reportSections.reduce(
        (acc, section) => {
          if (section.status === "success") {
            acc[section.title] = "Good";
          }
          return acc;
        },
        {} as Record<string, ReportStatusOption>,
      ),
      sectionNotes: {} as Record<string, string>,
    },
    validationSchema: InspectionSchema,
    onSubmit: async (values) => {
      if (!id) return;
      try {
        // 1. Prepare Sections
        const sections = await Promise.all(
          reportSections.map(async (section) => {
            const photos = values.sectionPhotos[section.title] ?? [];
            const status =
              getSectionStatus(section.title, values.sectionStatuses) || "Good";
            const sectionNote = values.sectionNotes[section.title] ?? "";

            let base64Photos: string[] = [];
            if (photos.length > 0) {
              base64Photos = await inspectionService.preparePhotos(
                photos.map((p) => p.uri),
              );
            }

            return {
              name: section.title,
              status: status as string,
              notes: sectionNote,
              photos: base64Photos,
            };
          }),
        );

        // 2. Prepare Documents
        const documents = await Promise.all(
          values.inspectionFiles.map(async (file) => {
            const uploaded = await inspectionService.uploadDocument(
              file.uri,
              file.name,
            );
            return uploaded;
          }),
        );

        const filteredDocuments = documents.filter(
          (d): d is { url: string; publicId: string } => !!d,
        );

        const input: CreateInspectionInput = {
          propertyId: id,
          sections,
          inspectionNotes: values.inspectionNotes,
          inspectionDocuments: filteredDocuments,
        };

        const saved = inspectionId
          ? await inspectionService.uploadInspectionReport({
              ...input,
              inspectionId,
            })
          : await inspectionService.createInspectionReport(input);
        toast.success("Inspection report uploaded successfully");
        if (saved?.id) {
          router.replace({
            pathname: "/inspection/findings",
            params: {
              inspectionId: saved.id,
              propertyId: id,
            },
          });
        } else {
          router.back();
        }
      } catch (error: any) {
        console.log("Failed to upload inspection report:", error);
        toast.error(error?.message || "Failed to upload inspection report");
      }
    },
  });

  const toggleSection = (section: string) => {
    if (expandedSections.includes(section)) {
      setExpandedSections(expandedSections.filter((s) => s !== section));
    } else {
      setExpandedSections([...expandedSections, section]);
    }
  };

  const imageItems = useMemo(
    () => formik.values.inspectionFiles.filter((f) => f.kind === "image"),
    [formik.values.inspectionFiles],
  );
  const fileItems = useMemo(
    () => formik.values.inspectionFiles.filter((f) => f.kind === "file"),
    [formik.values.inspectionFiles],
  );

  const addInspectionFiles = useCallback(
    (next: typeof formik.values.inspectionFiles) => {
      const merged = [...formik.values.inspectionFiles, ...next];
      formik.setFieldValue("inspectionFiles", merged);

      const firstNewImage = next.find((f) => f.kind === "image");
      if (firstNewImage && !formik.values.mainImageId) {
        formik.setFieldValue("mainImageId", firstNewImage.id);
      }
    },
    [
      formik.values.inspectionFiles,
      formik.values.mainImageId,
      formik.setFieldValue,
    ],
  );

  const removeInspectionFile = useCallback(
    (fileId: string) => {
      const next = formik.values.inspectionFiles.filter((f) => f.id !== fileId);
      formik.setFieldValue("inspectionFiles", next);

      const nextImages = next.filter((f) => f.kind === "image");
      if (formik.values.mainImageId === fileId) {
        formik.setFieldValue("mainImageId", nextImages[0]?.id ?? null);
      }
    },
    [
      formik.values.inspectionFiles,
      formik.values.mainImageId,
      formik.setFieldValue,
    ],
  );

  const pickImagesFromGallery = useCallback(async () => {
    const perm = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (perm.status !== "granted") {
      const req = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (req.status !== "granted") {
        toast.error("Photo permission denied");
        return [];
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.9,
      selectionLimit: 12,
    });

    if (result.canceled) return [];

    return result.assets.map((a) => ({
      uri: a.uri,
      name: a.fileName ?? "image.jpg",
    }));
  }, []);

  const takePhoto = useCallback(async () => {
    const perm = await ImagePicker.getCameraPermissionsAsync();
    if (perm.status !== "granted") {
      const req = await ImagePicker.requestCameraPermissionsAsync();
      if (req.status !== "granted") {
        toast.error("Camera permission denied");
        return [];
      }
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });

    if (result.canceled) return [];

    return result.assets.map((a) => ({
      uri: a.uri,
      name: a.fileName ?? "image.jpg",
    }));
  }, []);

  const addImagesToInspectionFiles = useCallback(
    (assets: { uri: string; name: string }[]) => {
      if (!assets.length) return;
      const next = assets.map((a) => ({
        id: String(uuid.v4()),
        uri: a.uri,
        name: a.name,
        kind: "image" as const,
      }));
      addInspectionFiles(next);
    },
    [addInspectionFiles],
  );

  const addImagesToSection = useCallback(
    (sectionTitle: string, assets: { uri: string; name: string }[]) => {
      if (!assets.length) return;
      const next = assets.map((a) => ({
        id: String(uuid.v4()),
        uri: a.uri,
        name: a.name,
      }));

      const existing = formik.values.sectionPhotos[sectionTitle] ?? [];
      const updatedPhotos = {
        ...formik.values.sectionPhotos,
        [sectionTitle]: [...existing, ...next],
      };
      formik.setFieldValue("sectionPhotos", updatedPhotos);

      if (!formik.values.sectionMainPhotoIds[sectionTitle]) {
        const updatedMainPhotoIds = {
          ...formik.values.sectionMainPhotoIds,
          [sectionTitle]: next[0]?.id ?? null,
        };
        formik.setFieldValue("sectionMainPhotoIds", updatedMainPhotoIds);
      }
    },
    [
      formik.values.sectionPhotos,
      formik.values.sectionMainPhotoIds,
      formik.setFieldValue,
    ],
  );

  const removeSectionPhoto = useCallback(
    (sectionTitle: string, photoId: string) => {
      const existing = formik.values.sectionPhotos[sectionTitle] ?? [];
      const next = existing.filter((p) => p.id !== photoId);

      const updatedPhotos = {
        ...formik.values.sectionPhotos,
        [sectionTitle]: next,
      };
      formik.setFieldValue("sectionPhotos", updatedPhotos);

      if (formik.values.sectionMainPhotoIds[sectionTitle] === photoId) {
        const updatedMainPhotoIds = {
          ...formik.values.sectionMainPhotoIds,
          [sectionTitle]: next[0]?.id ?? null,
        };
        formik.setFieldValue("sectionMainPhotoIds", updatedMainPhotoIds);
      }
    },
    [
      formik.values.sectionPhotos,
      formik.values.sectionMainPhotoIds,
      formik.setFieldValue,
    ],
  );

  const setSectionMainPhotoId = useCallback(
    (sectionTitle: string, photoId: string) => {
      const updatedMainPhotoIds = {
        ...formik.values.sectionMainPhotoIds,
        [sectionTitle]: photoId,
      };
      formik.setFieldValue("sectionMainPhotoIds", updatedMainPhotoIds);
    },
    [formik.values.sectionMainPhotoIds, formik.setFieldValue],
  );

  const pickFiles = useCallback(async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      type: "*/*",
    });

    if (result.canceled) return;

    const next = result.assets.map((a) => ({
      id: String(uuid.v4()),
      uri: a.uri,
      name: a.name,
      kind: a.mimeType?.startsWith("image/")
        ? ("image" as const)
        : ("file" as const),
    }));
    addInspectionFiles(next);
  }, [addInspectionFiles]);

  const handleAddInspectionFiles = useCallback(() => {
    Alert.alert("Add Inspection Files", "Choose an option", [
      {
        text: "Take Photo",
        onPress: () => {
          takePhoto().then(addImagesToInspectionFiles);
        },
      },
      {
        text: "Choose from Gallery",
        onPress: () => {
          pickImagesFromGallery().then(addImagesToInspectionFiles);
        },
      },
      { text: "Choose Files", onPress: pickFiles },
      { text: "Cancel", style: "cancel" },
    ]);
  }, [addImagesToInspectionFiles, pickFiles, pickImagesFromGallery, takePhoto]);

  const handleAddSectionPhotos = useCallback(
    (sectionTitle: string) => {
      Alert.alert("Add Photos", "Choose an option", [
        {
          text: "Take Photo",
          onPress: () => {
            takePhoto().then((assets) =>
              addImagesToSection(sectionTitle, assets),
            );
          },
        },
        {
          text: "Choose from Gallery",
          onPress: () => {
            pickImagesFromGallery().then((assets) =>
              addImagesToSection(sectionTitle, assets),
            );
          },
        },
        { text: "Cancel", style: "cancel" },
      ]);
    },
    [addImagesToSection, pickImagesFromGallery, takePhoto],
  );

  const setSectionStatus = useCallback(
    (sectionTitle: string, status: ReportStatusOption) => {
      const updatedStatuses = {
        ...formik.values.sectionStatuses,
        [sectionTitle]: status,
      };
      formik.setFieldValue("sectionStatuses", updatedStatuses);
    },
    [formik.values.sectionStatuses, formik.setFieldValue],
  );

  const setSectionNote = useCallback(
    (sectionTitle: string, note: string) => {
      const updatedNotes = {
        ...formik.values.sectionNotes,
        [sectionTitle]: note,
      };
      formik.setFieldValue("sectionNotes", updatedNotes);
    },
    [formik.values.sectionNotes, formik.setFieldValue],
  );

  const { data: listing, isLoading } = useQuery({
    queryKey: ["property", id, isMls],
    enabled: Boolean(id),
    queryFn: async () => {
      const result = await propertyService.getById(id as string, isMls);
      const data = result.item;
      if (!data) return null;
      const photos = (data.photos ?? []).filter(Boolean);
      const imageUrl = photos[0] ?? null;
      const cityParts = [
        data.address?.city ?? "",
        data.address?.state ?? "",
      ].filter(Boolean);
      const city = cityParts.join(", ");

      return {
        id: data.id ?? "",
        price: data.price ?? 0,
        originalPrice: data.price ?? 0,
        address: data.address?.streetAddress ?? "",
        city,
        neighborhood: "",
        beds: data.noOfBedrooms ?? 0,
        baths:
          (data.noOfFullBathRooms ?? 0) +
          (data.noOf12BathRooms ?? 0),
        sqft: data.livingArea ?? 0,
        image: imageUrl,
        description: data.description ?? undefined,
        images: photos,
      };
    },
  });

  if (!id) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <CustomText className="font-bold" size={18}>
          Property ID not found
        </CustomText>
        <CustomText className="text-[#757575] mt-2 text-center" size={14}>
          Please go back and open the inspection report from a property.
        </CustomText>
      </View>
    );
  }

  if (isLoading || formik.isSubmitting) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#0039FF" />
        {formik.isSubmitting && (
          <CustomText className="mt-4 text-[#757575]" size={14}>
            Uploading report...
          </CustomText>
        )}
      </View>
    );
  }

  if (!listing) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <CustomText className="font-bold" size={18}>
          Property not found
        </CustomText>
      </View>
    );
  }

  const address = [listing.address, listing.city].filter(Boolean).join(", ");
  const heroImages = listing.images ?? [];
  const heroImage = heroImages[0] ?? listing.image ?? null;
  const totalImages = heroImages.length || (heroImage ? 1 : 0);

  return (
    <View className="flex-1 bg-white">
      {/* Top Navigation Header */}
      <View style={{ paddingTop: insets.top }} className="bg-white">
        <View className="flex-row items-center px-4 py-4 gap-3">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 border border-[#0000001A] rounded-full items-center justify-center"
          >
            <ChevronLeft size={24} color="#000000" />
          </Pressable>
          <CustomText className="font-bold" size={18}>
            Inspection Report
          </CustomText>
        </View>
      </View>

      <CustomKeyBoardView
        className="flex-1"
        contentPaddingBottom={insets.bottom + 120}
      >
        {/* Property Banner */}
        <View className="relative h-[240px]">
          {heroImage && (
            <Image source={{ uri: heroImage }} className="w-full h-full" />
          )}
          {totalImages > 0 && (
            <View className="  absolute bottom-4 right-4 flex-row justify-end z-10">
              <View className="bg-black/35 rounded-full px-3 py-1.5 border border-white/30">
                <CustomText
                  className="text-white font-semibold tracking-tight"
                  size={13}
                >
                  1/{totalImages}
                </CustomText>
              </View>
            </View>
          )}
          <LinearGradient
            colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.72)"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.heroGradient}
          />
          <View className="absolute bottom-0 left-0 right-0 p-4">
            <View className="flex-row items-center gap-2">
              <CustomText className="text-white font-bold" size={24}>
                ${listing.price.toLocaleString()}
              </CustomText>
              {listing.originalPrice > listing.price && (
                <CustomText className="text-white/70 line-through" size={16}>
                  ${listing.originalPrice.toLocaleString()}
                </CustomText>
              )}
            </View>
            <CustomText className="text-white mb-2" size={14}>
              {address}
            </CustomText>
            <View className="flex-row gap-4">
              <BlurView
                intensity={32}
                tint="light"
                className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-white/32"
              >
                <Bed size={14} color="white" />
                <CustomText className="text-white" size={12}>
                  {listing.beds}bd
                </CustomText>
              </BlurView>
              <BlurView
                intensity={32}
                tint="light"
                className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-white/32"
              >
                <Bath size={14} color="white" />
                <CustomText className="text-white" size={12}>
                  {listing.baths}ba
                </CustomText>
              </BlurView>
              <BlurView
                intensity={32}
                tint="light"
                className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-white/32"
              >
                <Move size={14} color="white" />
                <CustomText className="text-white" size={12}>
                  {listing.sqft.toLocaleString()} sqft
                </CustomText>
              </BlurView>
            </View>
          </View>
        </View>

        {/* Reports Overview */}
        <View className="px-4 mt-6">
          <CustomText className="font-bold mb-4" size={18}>
            Reports Overview
          </CustomText>

          <View className="gap-5">
            {reportSections.map((section, index) => {
              const isExpanded = expandedSections.includes(section.title);
              const photos = formik.values.sectionPhotos[section.title] ?? [];
              const mainPhotoId =
                formik.values.sectionMainPhotoIds[section.title] ?? null;
              const selectedStatus = getSectionStatus(
                section.title,
                formik.values.sectionStatuses,
              );
              const sectionNote =
                formik.values.sectionNotes[section.title] ?? "";
              return (
                <ReportSectionCard
                  key={section.title ?? index}
                  section={section}
                  isExpanded={isExpanded}
                  onToggle={() => toggleSection(section.title)}
                  onAddPhotos={() => handleAddSectionPhotos(section.title)}
                  selectedStatus={selectedStatus}
                  onSelectStatus={(status) =>
                    setSectionStatus(section.title, status)
                  }
                  photos={photos}
                  mainPhotoId={mainPhotoId}
                  onSetMainPhotoId={(photoId) =>
                    setSectionMainPhotoId(section.title, photoId)
                  }
                  onRemovePhoto={(photoId) =>
                    removeSectionPhoto(section.title, photoId)
                  }
                  notes={sectionNote}
                  onNotesChange={(note) => setSectionNote(section.title, note)}
                />
              );
            })}
          </View>
        </View>

        {/* Inspection Notes */}
        <View className="px-4 mt-8">
          <CustomText className="font-bold mb-3" size={18}>
            Inspection Notes (Optional)
          </CustomText>
          <TextInput
            placeholder="Add any additional notes here..."
            className="p-4 border border-[#C4C4C4] rounded-[12px] h-[120px] text-left align-top"
            multiline
            value={formik.values.inspectionNotes}
            onChangeText={(text) =>
              formik.setFieldValue("inspectionNotes", text)
            }
          />
        </View>

        <InspectionFilesSection
          onAdd={handleAddInspectionFiles}
          imageItems={imageItems}
          mainImageId={formik.values.mainImageId}
          onSetMainImageId={(id) => formik.setFieldValue("mainImageId", id)}
          onRemove={removeInspectionFile}
          fileItems={fileItems}
        />
      </CustomKeyBoardView>

      {/* Bottom Navigation */}
      <View
        style={{ paddingBottom: insets.bottom + 20 }}
        className="absolute bottom-0 left-0 right-0 px-4 bg-white pt-4 flex-row gap-2.5 border-t border-[#0000000D]"
      >
        <CustomButton
          label="Save Draft"
          className="flex-1 mb-0 bg-transparent border border-[#0000001A]  "
          textClassName="text-black"
          onPress={() => toast.info("Draft feature coming soon")}
        />

        <CustomButton
          label="Save & Upload"
          className="flex-1 mb-0 "
          onPress={() => formik.handleSubmit()}
          loading={formik.isSubmitting}
        />
      </View>
    </View>
  );
};

export default InspectionReportScreen;

const styles = StyleSheet.create({
  heroGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "100%",
  },
});
