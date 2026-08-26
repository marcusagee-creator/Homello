import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Pressable,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { MapPin, Trash2, Plus, X } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { useUser } from "@/contexts";
import client from "@/lib/ApolloClient";
import { OnboardingMutations } from "@/lib/graphql/onboardingMutations";
import { useAuthStore } from "@/store";
import { useSettingModal } from "@/contexts/model-settings";

type PendingPlace = {
  address: string;
  lat: number;
  lng: number;
};

const FavoritePlacesSection = () => {
  const { user } = useUser();
  const { updateUser } = useAuthStore();
  const { openModal } = useSettingModal();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [pendingPlace, setPendingPlace] = useState<PendingPlace | null>(null);
  const [placeName, setPlaceName] = useState("");
  const [nameError, setNameError] = useState("");
  const [isNameModalVisible, setIsNameModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const nameModalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const favoritePlaces = user?.userDetails?.favoritePlaces || [];

  useEffect(() => {
    return () => {
      if (nameModalTimerRef.current) {
        clearTimeout(nameModalTimerRef.current);
      }
    };
  }, []);

  const handleRemovePlace = (id: string, name: string) => {
    Alert.alert(
      "Remove Favorite Place",
      `Are you sure you want to remove "${name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            setRemovingId(id);
            try {
              const { data } = await client.mutate<{ removeFavoritePlace: any }>({
                mutation: OnboardingMutations.removeFavoritePlaceMutation,
                variables: { id },
              });

              if (data?.removeFavoritePlace) {
                updateUser({
                  userDetails: {
                    ...(useAuthStore.getState().user?.userDetails || {}),
                    ...data.removeFavoritePlace,
                  },
                });
              }
            } catch (error: any) {
              console.log("Failed to remove favorite place:", error);
              Alert.alert("Error", "Failed to remove favorite place");
            } finally {
              setRemovingId(null);
            }
          },
        },
      ],
    );
  };

  const closeNameModal = () => {
    if (isSaving) return;

    setIsNameModalVisible(false);
    setPendingPlace(null);
    setPlaceName("");
    setNameError("");
  };

  const handleSavePlace = async () => {
    const name = placeName.trim();

    if (!name) {
      setNameError("Please enter a name for this place.");
      return;
    }

    if (!pendingPlace) return;

    setIsSaving(true);
    try {
      const { data } = await client.mutate<{ addFavoritePlace: any }>({
        mutation: OnboardingMutations.addFavoritePlaceMutation,
        variables: {
          input: {
            name,
            address: pendingPlace.address,
            category: "Other",
            coordinates: {
              lat: pendingPlace.lat,
              lng: pendingPlace.lng,
            },
          },
        },
      });

      if (data?.addFavoritePlace) {
        updateUser({
          userDetails: {
            ...(useAuthStore.getState().user?.userDetails || {}),
            ...data.addFavoritePlace,
          },
        });
        setIsNameModalVisible(false);
        setPendingPlace(null);
        setPlaceName("");
        setNameError("");
      }
    } catch (error: any) {
      console.log("Failed to add favorite place:", error);
      Alert.alert("Error", "Failed to add favorite place");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddPlace = () => {
    openModal("addAddressSearchModal", {
      onResult: (details: any) => {
        const address = details.address;
        const lat = details.lat;
        const lng = details.lng;

        if (!address || lat === undefined || lng === undefined) {
          Alert.alert("Error", "Could not get location details. Please try again.");
          return;
        }

        setPendingPlace({ address, lat, lng });
        setPlaceName("");
        setNameError("");

        // Let the address-search native modal dismiss before presenting another one.
        nameModalTimerRef.current = setTimeout(() => {
          setIsNameModalVisible(true);
          nameModalTimerRef.current = null;
        }, 350);
      },
    });
  };

  return (
    <>
      <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)] border border-black/15 relative">
        <View className="flex-row items-center justify-between mb-6">
          <CustomText className="text-gray-900 font-bold" size={16}>
            Lifestyle & Favorite Places
          </CustomText>
          <Pressable onPress={handleAddPlace} className="active:opacity-70">
            <Plus size={20} color="#111827" />
          </Pressable>
        </View>

        <View className="gap-4">
          {favoritePlaces.length === 0 ? (
            <CustomText className="text-gray-500 italic">
              No favorite places added yet.
            </CustomText>
          ) : (
            favoritePlaces.map((place, index) => (
              <View key={place?.id || index} className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1 gap-3">
                  <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                    <MapPin size={20} color="#1F4FFF" />
                  </View>
                  <View className="flex-1">
                    <CustomText className="text-gray-900 font-semibold" size={14}>
                      {place?.name}
                    </CustomText>
                    <CustomText className="text-gray-500" size={12} numberOfLines={1}>
                      {place?.address}
                    </CustomText>
                  </View>
                </View>
                <Pressable
                  onPress={() => handleRemovePlace(place?.id!, place?.name!)}
                  disabled={removingId === place?.id}
                  className="p-2"
                >
                  {removingId === place?.id ? (
                    <ActivityIndicator size="small" color="#EF4444" />
                  ) : (
                    <Trash2 size={18} color="#EF4444" />
                  )}
                </Pressable>
              </View>
            ))
          )}
        </View>
      </View>

      <Modal
        visible={isNameModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeNameModal}
      >
        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1, justifyContent: "flex-end" }}
        >
          <Pressable
            className="absolute inset-0 bg-black/40"
            onPress={closeNameModal}
          />
          <View className="bg-white rounded-t-[32px] px-6 pt-6 pb-8">
            <View className="flex-row items-center justify-between mb-2">
              <CustomText className="text-gray-900 font-bold" size={22}>
                Name this place
              </CustomText>
              <Pressable
                onPress={closeNameModal}
                disabled={isSaving}
                className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
              >
                <X size={20} color="#111827" />
              </Pressable>
            </View>

            <CustomText className="text-gray-500 mb-5" size={14}>
              Give this place a name, such as Work, Gym, or Favorite Coffee.
            </CustomText>

            <TextInput
              value={placeName}
              onChangeText={(value) => {
                setPlaceName(value);
                if (nameError) setNameError("");
              }}
              placeholder="Place name"
              placeholderTextColor="#9CA3AF"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSavePlace}
              editable={!isSaving}
              className={`h-14 rounded-2xl border px-4 text-base text-gray-900 ${
                nameError ? "border-red-500" : "border-gray-200"
              }`}
            />
            {nameError ? (
              <CustomText className="text-red-500 mt-2" size={12}>
                {nameError}
              </CustomText>
            ) : null}

            <CustomButton
              label="Save place"
              onPress={handleSavePlace}
              loading={isSaving}
              className="mt-6 mb-0"
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

export default FavoritePlacesSection;
