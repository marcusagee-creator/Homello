import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PostPropertyState } from "@/store/usePostPropertyStore";

const DRAFTS_STORAGE_KEY = "post-property-drafts";

export type Draft = PostPropertyState & {
  draftId: string;
  updatedAt: number;
};

const getDrafts = async (): Promise<Draft[]> => {
  try {
    const drafts = await AsyncStorage.getItem(DRAFTS_STORAGE_KEY);
    return drafts ? JSON.parse(drafts) : [];
  } catch (e) {
    console.log("Failed to load drafts", e);
    return [];
  }
};

const saveDraft = async (draft: PostPropertyState) => {
  const drafts = await getDrafts();
  const now = Date.now();
  const draftId = draft.draftId || String(now);
  const nextDraft = { ...draft, draftId, updatedAt: now };

  const index = drafts.findIndex((d) => d.draftId === draftId);
  if (index > -1) {
    drafts[index] = nextDraft;
  } else {
    drafts.push(nextDraft);
  }

  await AsyncStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
  return nextDraft;
};

const deleteDraft = async (draftId: string) => {
  const drafts = await getDrafts();
  const nextDrafts = drafts.filter((d) => d.draftId !== draftId);
  await AsyncStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(nextDrafts));
};

const getDraftById = async (draftId: string): Promise<Draft | null> => {
  const drafts = await getDrafts();
  return drafts.find((d) => d.draftId === draftId) || null;
};

export const draftService = {
  getDrafts,
  getDraftById,
  saveDraft,
  deleteDraft,
};
