
import { create } from "zustand";

type FurniturePreviewState = {
  pendingImageUri: string | null;
  setPendingImageUri: (uri: string | null) => void;
};

export const useFurniturePreviewStore = create<FurniturePreviewState>((set) => ({
  pendingImageUri: null,
  setPendingImageUri: (uri) => set({ pendingImageUri: uri }),
}));
