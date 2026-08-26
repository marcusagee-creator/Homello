
import React, { useState } from "react";
import { View, Pressable, Alert, ActivityIndicator, Image, ScrollView, Modal, Dimensions } from "react-native";
import { router } from "expo-router";
import { Trash2, ArrowLeft, X, Armchair } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { getMyFurniturePreviewsQuery, deleteFurniturePreviewMutation } from "@/lib/graphql/furniturePreviewQueries";
import useInsets from "@/hooks/useInsets";
import { StatusBar } from "expo-status-bar";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const GRID_GAP = 14;
const GRID_CARD_WIDTH = (SCREEN_WIDTH - 40 - GRID_GAP) / 2;

const MyFurnitureDesignsPage = () => {
  const { top, bottom } = useInsets();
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
    <View className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      <View
        style={{ paddingTop: top + 8 }}
      className="bg-white px-5 pb-5 border-b border-gray-100"
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            className="w-11 h-11 rounded-full bg-gray-100 items-center justify-center active:opacity-80"
          >
            <ArrowLeft size={22} color="#111827" />
          </Pressable>
          <View className="items-center">
            <CustomText className="text-gray-900 font-bold" size={18}>
              My Furniture Designs
            </CustomText>
            {!isLoading && (
              <CustomText className="text-gray-500 mt-0.5" size={12}>
                {furniturePreviews.length} saved preview{furniturePreviews.length === 1 ? "" : "s"}
              </CustomText>
            )}
          </View>
          <View className="w-11 h-11" />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: Math.max(bottom, 16) + 24 }}
      >
        {isLoading ? (
          <View className="items-center justify-center py-20 rounded-[28px] bg-white border border-gray-100">
            <ActivityIndicator size="large" color="#1F4FFF" />
          </View>
        ) : furniturePreviews.length === 0 ? (
          <View className="items-center justify-center py-20 px-8 rounded-[28px] bg-white border border-gray-100">
            <View className="w-14 h-14 rounded-full bg-primary/10 items-center justify-center mb-4">
              <Armchair size={26} color="#1F4FFF" />
            </View>
            <CustomText className="text-gray-900 font-semibold text-center" size={17}>
              No furniture designs yet
            </CustomText>
            <CustomText className="text-gray-500 text-center mt-2" size={13}>
              Save erased furniture and it will show up here.
            </CustomText>
          </View>
        ) : (
          <View className="flex-row flex-wrap" style={{ gap: GRID_GAP }}>
            {furniturePreviews.map((preview: any) => (
              <View
                key={preview.id}
                style={{ width: GRID_CARD_WIDTH }}
                className="relative rounded-[24px] bg-white p-2 border border-gray-100 shadow-[0px_8px_20px_rgba(15,23,42,0.05)]"
              >
                <Pressable
                  onPress={() => setSelectedImage(preview.processedFurnitureUrl || preview.originalFurnitureUrl)}
                  style={{ height: GRID_CARD_WIDTH * 0.72 }}
                  className="rounded-[20px] overflow-hidden bg-gray-100 active:opacity-90"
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
          </View>
        )}
      </ScrollView>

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
    </View>
  );
};

export default MyFurnitureDesignsPage;
