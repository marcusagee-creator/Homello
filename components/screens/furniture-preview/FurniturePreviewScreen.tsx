
import React, { useState, useRef } from "react";
import {
  View,
  Dimensions,
  Image,
  Alert,
  Share,
  ActivityIndicator,
  Pressable,
  Modal,
  ScrollView,
} from "react-native";
import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { captureRef } from "react-native-view-shot";
import { useFurniturePreviewStore } from "@/store";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { ArrowLeft, Camera, Image as ImageIcon, Save, Download, Armchair, X } from "lucide-react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import FurniturePiece from "./FurniturePiece";
import { StatusBar } from "expo-status-bar";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { getMyFurniturePreviewsQuery, saveFurniturePreviewMutation } from "@/lib/graphql/furniturePreviewQueries";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CANVAS_HORIZONTAL_PADDING = 16;
const CANVAS_WIDTH = SCREEN_WIDTH - CANVAS_HORIZONTAL_PADDING * 2;
const CANVAS_CONTENT_WIDTH = CANVAS_WIDTH - 24;
const CANVAS_HEIGHT = CANVAS_CONTENT_WIDTH * 0.72;
const FURNITURE_PIECE_SIZE = 200;
const SAVED_GRID_GAP = 14;
const SAVED_CARD_WIDTH = (SCREEN_WIDTH - 40 - SAVED_GRID_GAP) / 2;

type FurnitureItem = {
  id: string;
  uri: string;
  x: number;
  y: number;
  scale: number;
  rotation: number; // in radians
};

const FurniturePreviewScreen: React.FC = () => {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{
    propertyId: string;
    roomImage: string;
  }>();
  const queryClient = useQueryClient();
  const [furnitureItems, setFurnitureItems] = useState<FurnitureItem[]>([]);
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isSavedPickerOpen, setIsSavedPickerOpen] = useState(false);
  const previewRef = useRef<View>(null);
  const { pendingImageUri, setPendingImageUri } = useFurniturePreviewStore();

  const savedPreviewsQuery = useQuery({
    queryKey: ["my-furniture-previews"],
    queryFn: async () => {
      const result: any = await client.query({
        query: getMyFurniturePreviewsQuery,
        fetchPolicy: "network-only",
      });
      return result.data.getMyFurniturePreviews;
    },
  });

  const savePreviewMutation = useMutation({
    mutationFn: async (variables: any) => {
      const result: any = await client.mutate({
        mutation: saveFurniturePreviewMutation,
        variables,
      });
      return result.data.saveFurniturePreview;
    },
    onError: (error: any) => {
      console.error("Error saving design:", error);
      Alert.alert("Error", error.message || "Failed to save design");
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      console.log("FurniturePreviewScreen useFocusEffect triggered");
      console.log("Pending image uri from store:", pendingImageUri);

      if (pendingImageUri) {
        const newItem: FurnitureItem = {
          id: Date.now().toString(),
          uri: pendingImageUri,
          x: CANVAS_CONTENT_WIDTH / 2 - FURNITURE_PIECE_SIZE / 2,
          y: CANVAS_HEIGHT / 2 - FURNITURE_PIECE_SIZE / 2,
          scale: 1,
          rotation: 0,
        };
        console.log("Adding new furniture item:", newItem);
        setFurnitureItems((prev) => [...prev, newItem]);
        setPendingImageUri(null);
      }
    }, [pendingImageUri, setPendingImageUri])
  );

  const resetFurniture = (id: string) => {
    setFurnitureItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
            ...item,
            x: CANVAS_CONTENT_WIDTH / 2 - FURNITURE_PIECE_SIZE / 2,
            y: CANVAS_HEIGHT / 2 - FURNITURE_PIECE_SIZE / 2,
            scale: 1,
            rotation: 0,
          }
          : item
      )
    );
  };

  const updateFurniture = (id: string, updates: Partial<FurnitureItem>) => {
    setFurnitureItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

  const addSavedFurnitureToCanvas = (preview: any) => {
    const uri = preview?.processedFurnitureUrl || preview?.originalFurnitureUrl;
    if (!uri) {
      Alert.alert("Error", "This saved furniture item is missing an image.");
      return;
    }

    const t = preview?.transformationData;
    const x = typeof t?.x === "number" ? t.x : CANVAS_CONTENT_WIDTH / 2 - FURNITURE_PIECE_SIZE / 2;
    const y = typeof t?.y === "number" ? t.y : CANVAS_HEIGHT / 2 - FURNITURE_PIECE_SIZE / 2;
    const scale = typeof t?.scale === "number" ? t.scale : 1;
    const rotation = typeof t?.rotation === "number" ? t.rotation : 0;

    const boundedX = clamp(x, 0, Math.max(0, CANVAS_CONTENT_WIDTH - FURNITURE_PIECE_SIZE));
    const boundedY = clamp(y, 0, Math.max(0, CANVAS_HEIGHT - FURNITURE_PIECE_SIZE));

    const newItem: FurnitureItem = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      uri,
      x: boundedX,
      y: boundedY,
      scale,
      rotation,
    };

    setFurnitureItems((prev) => [...prev, newItem]);
    setSelectedFurniture(newItem.id);
    setIsSavedPickerOpen(false);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets[0].uri) {
      router.push({
        pathname: "/background-eraser",
        params: {
          imageUri: result.assets[0].uri,
          propertyId: params.propertyId,
          roomImage: params.roomImage,
        },
      });
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission to access camera is required!");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets[0].uri) {
      router.push({
        pathname: "/background-eraser",
        params: {
          imageUri: result.assets[0].uri,
          propertyId: params.propertyId,
          roomImage: params.roomImage,
        },
      });
    }
  };

  const captureDesign = async () => {
    setIsExporting(true);
    try {
      // Wait one frame
      await new Promise(resolve => requestAnimationFrame(resolve));

      // Capture preview area
      const uri = await captureRef(previewRef, {
        format: "png",
        quality: 1,
      });
      return uri;
    } finally {
      setIsExporting(false);
    }
  };

  const captureAndShare = async () => {
    try {
      const uri = await captureDesign();
      if (uri) {
        await Share.share({
          url: uri,
          message: "Check out my furniture design!",
        });
      }
    } catch (error) {
      console.error("Error capturing design:", error);
      Alert.alert("Error", "Failed to capture design");
    }
  };

  const saveToApp = async () => {
    try {
      console.log("Furniture item count:", furnitureItems.length);

      if (furnitureItems.length === 0) {
        Alert.alert("Oops", "You need to add at least one furniture item to save your design!");
        return;
      }

      await Promise.all(
        furnitureItems.map(async (item) => {
          const furnitureBase64 = await FileSystem.readAsStringAsync(item.uri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          const furnitureImageBase64 = `data:image/png;base64,${furnitureBase64}`;

          return savePreviewMutation.mutateAsync({
            input: {
              propertyId: params.propertyId,
              originalFurnitureUrl: item.uri,
              furnitureImageBase64,
              transformationData: {
                x: item.x,
                y: item.y,
                scale: item.scale,
                rotation: item.rotation,
              },
            },
          });
        })
      );

      await queryClient.invalidateQueries({ queryKey: ["my-furniture-previews"] });

      Alert.alert("Success!", "Your furniture has been saved!");
    } catch (error) {
      console.error("Error saving to app:", error);
      queryClient.invalidateQueries({ queryKey: ["my-furniture-previews"] });
      Alert.alert("Error", "Failed to save design");
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 bg-[#F7F8FB]">
        <StatusBar style="dark" />
        <View
          style={{ paddingTop: top + 8 }}
          className="bg-white px-5 pb-4 border-b border-gray-100"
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
                Furniture Preview
              </CustomText>
              <CustomText className="text-gray-500 mt-0.5" size={12}>
                Drag, pinch, and rotate furniture
              </CustomText>
            </View>
            <View className="w-11 h-11" />
          </View>
        </View>

        <View className="flex-1 justify-center px-4 py-5">
          <View className="rounded-[28px] bg-white p-3 shadow-[0px_12px_28px_rgba(15,23,42,0.08)] border border-gray-100">
            <View
              ref={previewRef}
              collapsable={false}
              style={{ width: CANVAS_CONTENT_WIDTH, height: CANVAS_HEIGHT }}
              className="rounded-[22px] bg-gray-100"
            >
              <Image
                source={typeof params.roomImage === "string" ? { uri: params.roomImage } : params.roomImage}
                style={{ width: CANVAS_CONTENT_WIDTH, height: CANVAS_HEIGHT, borderRadius: 22 }}
                resizeMode="cover"
                onLoadStart={() => console.log("Room image onLoadStart, params.roomImage:", params.roomImage)}
                onLoad={() => console.log("Room image onLoad")}
                onError={(e) => console.error("Room image onError:", e.nativeEvent.error)}
              />

              <View className="absolute inset-0">
                {furnitureItems.map((item) => (
                  <FurniturePiece
                    key={item.id}
                    item={item}
                    isSelected={!isExporting && selectedFurniture === item.id}
                    isExporting={isExporting}
                    onSelect={() => setSelectedFurniture(item.id)}
                    onUpdate={(updates) => updateFurniture(item.id, updates)}
                    onReset={() => resetFurniture(item.id)}
                    onDelete={() => {
                      setFurnitureItems((prev) => prev.filter((i) => i.id !== item.id));
                      setSelectedFurniture(null);
                    }}
                  />
                ))}
              </View>
            </View>
          </View>
        </View>

        <View
          style={{ paddingBottom: Math.max(bottom, 12) + 12 }}
          className="bg-white px-5 pt-5 gap-3 border-t border-gray-100"
        >
          <CustomButton
            className="mb-0 h-12 rounded-[18px] bg-[#EEF3FF] border border-primary/15"
            onPress={() => {
              setIsSavedPickerOpen(true);
              savedPreviewsQuery.refetch();
            }}
            label="Use Saved Furniture"
            disabled={savePreviewMutation.isPending}
          >
            <View className="flex-row items-center justify-center gap-2">
              <Armchair size={20} color="#1F4FFF" />
              <CustomText className="text-primary font-semibold" size={15}>
                Use Saved Furniture
              </CustomText>
            </View>
          </CustomButton>
          <View className="flex-row gap-3">
            <CustomButton
              className="flex-1 mb-0 h-14 rounded-[18px]"
              onPress={pickImage}
              label="Add from Gallery"
              disabled={savePreviewMutation.isPending}
            >
              <View className="flex-row items-center justify-center gap-2">
                <ImageIcon size={20} color="white" />
                <CustomText className="text-white font-semibold" size={16}>
                  Add from Gallery
                </CustomText>
              </View>
            </CustomButton>

          </View>
          <View className="flex-row gap-3">
            {/* <CustomButton
              className="flex-1 mb-0 h-14 rounded-[18px] bg-[#EEF3FF] border border-primary/15"
              onPress={captureAndShare}
              label="Capture & Share"
              disabled={savePreviewMutation.isPending}
            >
              <View className="flex-row items-center justify-center gap-2">
                <Download size={20} color="#1F4FFF" />
                <CustomText className="text-primary font-semibold" size={16}>
                  Capture & Share
                </CustomText>
              </View>
            </CustomButton> */}
            <CustomButton
              className="flex-1 mb-0 h-14 rounded-[18px]"
              onPress={takePhoto}
              label="Take Photo"
              disabled={savePreviewMutation.isPending}
            >
              <View className="flex-row items-center justify-center gap-2">
                <Camera size={20} color="white" />
                <CustomText className="text-white font-semibold" size={16}>
                  Take Photo
                </CustomText>
              </View>
            </CustomButton>
            <CustomButton
              className="flex-1 mb-0 h-14 rounded-[18px]"
              onPress={saveToApp}
              label={savePreviewMutation.isPending ? "Saving..." : "Save Furnitures"}
              disabled={savePreviewMutation.isPending}
            >
              <View className="flex-row items-center justify-center gap-2">
                {savePreviewMutation.isPending ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Save size={20} color="white" />
                )}
                <CustomText className="text-white font-semibold" size={16}>
                  {savePreviewMutation.isPending ? "Saving..." : "Save Furnitures"}
                </CustomText>
              </View>
            </CustomButton>
          </View>
        </View>

        <Modal
          visible={isSavedPickerOpen}
          transparent
          animationType="slide"
          onRequestClose={() => setIsSavedPickerOpen(false)}
        >
          <View className="flex-1 bg-black/40 justify-end">
            <Pressable className="flex-1" onPress={() => setIsSavedPickerOpen(false)} />
            <View
              style={{ maxHeight: SCREEN_HEIGHT * 0.7 }}
              className="bg-white rounded-t-[28px] px-5 pt-5 pb-6"
            >
              <View className="flex-row items-center justify-between mb-4">
                <View>
                  <CustomText className="text-gray-900 font-bold" size={17}>
                    Saved Furniture
                  </CustomText>
                  <CustomText className="text-gray-500 mt-0.5" size={12}>
                    Tap one to add it to this room
                  </CustomText>
                </View>
                <Pressable
                  onPress={() => setIsSavedPickerOpen(false)}
                  className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center active:opacity-80"
                >
                  <X size={18} color="#111827" />
                </Pressable>
              </View>

              {savedPreviewsQuery.isLoading ? (
                <View className="items-center justify-center py-12 rounded-[20px] bg-gray-50 border border-gray-100">
                  <ActivityIndicator size="large" color="#1F4FFF" />
                </View>
              ) : (savedPreviewsQuery.data || []).length === 0 ? (
                <View className="items-center justify-center py-12 rounded-[20px] bg-gray-50 border border-gray-100 px-6">
                  <View className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center mb-3">
                    <Armchair size={22} color="#1F4FFF" />
                  </View>
                  <CustomText className="text-gray-900 font-semibold text-center" size={15}>
                    No saved furniture yet
                  </CustomText>
                  <CustomText className="text-gray-500 text-center mt-1" size={12}>
                    Tap “Save Furnitures” after placing furniture to save it.
                  </CustomText>
                </View>
              ) : (
                <ScrollView contentContainerStyle={{ paddingBottom: 4 }}>
                  <View className="flex-row flex-wrap" style={{ gap: SAVED_GRID_GAP }}>
                    {(savedPreviewsQuery.data || []).map((preview: any) => {
                      const uri = preview.processedFurnitureUrl || preview.originalFurnitureUrl;
                      if (!uri) return null;
                      return (
                        <Pressable
                          key={preview.id}
                          onPress={() => addSavedFurnitureToCanvas(preview)}
                          style={{ width: SAVED_CARD_WIDTH }}
                          className="rounded-[22px] bg-white p-2 border border-gray-100 shadow-[0px_8px_20px_rgba(15,23,42,0.05)] active:opacity-90"
                        >
                          <View
                            style={{ height: SAVED_CARD_WIDTH * 0.72 }}
                            className="rounded-[18px] overflow-hidden bg-gray-100 items-center justify-center"
                          >
                            <Image
                              source={{ uri }}
                              className="w-full h-full"
                              resizeMode="contain"
                            />
                          </View>
                          <View className="mt-2 flex-row items-center justify-center">
                            <CustomText className="text-primary font-semibold" size={13}>
                              Add
                            </CustomText>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </ScrollView>
              )}
            </View>
          </View>
        </Modal>
      </View>
    </GestureHandlerRootView>
  );
};

export default FurniturePreviewScreen;
