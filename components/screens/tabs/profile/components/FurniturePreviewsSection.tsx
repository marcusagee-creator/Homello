
import React, { useState } from "react";
import { View, Pressable, Alert, ActivityIndicator, Image, ScrollView, Modal, Dimensions } from "react-native";
import { Trash2, ChevronRight, X, Armchair } from "lucide-react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { getMyFurniturePreviewsQuery, deleteFurniturePreviewMutation } from "@/lib/graphql/furniturePreviewQueries";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const PREVIEW_CARD_WIDTH = Math.min(SCREEN_WIDTH * 0.62, 260);

const FurniturePreviewsSection = () => {
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["my-furniture-previews"],
    queryFn: async () => {
      const result: any = await client.query({
        query: getMyFurniturePreviewsQuery,
      });
      return result.data.getMyFurniturePreviews;
    },
  });

  const deletePreviewMutation = useMutation({
    mutationFn: async (id: string) => {
      const result: any = await client.mutate({
        mutation: deleteFurniturePreviewMutation,
        variables: { id },
      });
      return result.data.deleteFurniturePreview;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-furniture-previews"] });
    },
    onError: (error: any) => {
      console.error("Error deleting preview:", error);
      Alert.alert("Error", error.message || "Failed to delete furniture design");
    },
  });

  const furniturePreviews = data || [];

  const handleDeletePreview = (id: string) => {
    Alert.alert(
      "Delete Furniture Design",
      "Are you sure you want to delete this furniture design?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeletingId(id);
            deletePreviewMutation.mutate(id);
            setDeletingId(null);
          },
        },
      ],
    );
  };

  return (
    <>
      <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)] border border-black/15 relative">
        <View className="flex-row items-start justify-between mb-5 gap-4">
          <View className="flex-1">
            <CustomText className="text-gray-900 font-bold" size={18}>
              My Furniture Designs
            </CustomText>
            {furniturePreviews.length > 0 && (
              <CustomText className="text-gray-500 mt-1" size={12}>
                {furniturePreviews.length} saved preview{furniturePreviews.length === 1 ? "" : "s"}
              </CustomText>
            )}
          </View>
          {furniturePreviews.length > 0 && (
            <Pressable
              onPress={() => router.push("/my-furniture-designs")}
              className="flex-row items-center gap-1 rounded-full bg-primary/10 px-3 py-2 active:opacity-80"
            >
              <CustomText className="text-primary font-semibold" size={13}>
                View More
              </CustomText>
              <ChevronRight size={15} color="#1F4FFF" />
            </Pressable>
          )}
        </View>

        {isLoading ? (
          <View className="items-center justify-center py-12 rounded-3xl bg-gray-50">
            <ActivityIndicator size="large" color="#1F4FFF" />
          </View>
        ) : furniturePreviews.length === 0 ? (
          <View className="items-center justify-center rounded-3xl bg-gray-50 px-5 py-10">
            <View className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center mb-3">
              <Armchair size={22} color="#1F4FFF" />
            </View>
            <CustomText className="text-gray-900 font-semibold text-center" size={15}>
              No furniture designs yet
            </CustomText>
            <CustomText className="text-gray-500 text-center mt-1" size={12}>
              Saved furniture will appear here.
            </CustomText>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 16, paddingRight: 4 }}
          >
            {furniturePreviews.map((preview: any) => (
              <View
                key={preview.id}
                style={{ width: PREVIEW_CARD_WIDTH }}
                className="relative rounded-[24px] bg-gray-50 p-2"
              >
                <Pressable
                  onPress={() => setSelectedImage(preview.processedFurnitureUrl || preview.originalFurnitureUrl)}
                  className="h-36 rounded-[20px] overflow-hidden bg-gray-100 active:opacity-90"
                >
                  <Image
                    source={{ uri: preview.processedFurnitureUrl || preview.originalFurnitureUrl }}
                    className="w-full h-full"
                    resizeMode="contain"
                  />
                </Pressable>
                <Pressable
                  onPress={() => handleDeletePreview(preview.id)}
                  disabled={deletePreviewMutation.isPending && deletingId === preview.id}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 items-center justify-center shadow-lg border border-red-100"
                >
                  {deletePreviewMutation.isPending && deletingId === preview.id ? (
                    <ActivityIndicator size="small" color="#EF4444" />
                  ) : (
                    <Trash2 size={18} color="#EF4444" />
                  )}
                </Pressable>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Image Viewer Modal */}
      <Modal
        visible={!!selectedImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View className="flex-1 bg-black/95 items-center justify-center">
          <Pressable
            onPress={() => setSelectedImage(null)}
            className="absolute top-10 right-5 z-10 p-2 bg-black/30 rounded-full"
          >
            <X size={28} color="white" />
          </Pressable>
          <Image
            source={{ uri: selectedImage || "" }}
            style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.75 }}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </>
  );
};

export default FurniturePreviewsSection;
