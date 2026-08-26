import { create } from "zustand";

interface InspectionScheduleState {
  propertyId: string | null;
  inspectorId: string | null;
  inspectorName: string | null;
  selectedDate: Date | null;
  selectedTime: string | null;
  estimatedPrice: string;
  contactNote: string;

  setPropertyId: (propertyId: string) => void;
  setInspector: (id: string, name: string) => void;
  setDate: (date: Date) => void;
  setTime: (time: string) => void;
  setEstimatedPrice: (price: string) => void;
  setContactNote: (note: string) => void;
  reset: () => void;
}

const initial = {
  propertyId: null as string | null,
  inspectorId: null as string | null,
  inspectorName: null as string | null,
  selectedDate: null as Date | null,
  selectedTime: null as string | null,
  estimatedPrice: "",
  contactNote: "",
};

export const useInspectionStore = create<InspectionScheduleState>((set) => ({
  ...initial,
  setPropertyId: (propertyId) => set({ propertyId }),
  setInspector: (id, name) => set({ inspectorId: id, inspectorName: name }),
  setDate: (date) => set({ selectedDate: date }),
  setTime: (time) => set({ selectedTime: time }),
  setEstimatedPrice: (price) => set({ estimatedPrice: price }),
  setContactNote: (note) => set({ contactNote: note }),
  reset: () => set({ ...initial }),
}));
