import { create } from 'zustand';

interface TourState {
  propertyId: string | null;
  selectedDate: Date | null;
  selectedTime: string | null; // e.g., "09:41 AM"
  message: string;
  name: string;
  email: string;
  phone: string;
  
  // Actions
  setPropertyId: (id: string) => void;
  setDate: (date: Date) => void;
  setTime: (time: string) => void;
  setContactInfo: (info: { name: string; email: string; phone: string; message: string }) => void;
  reset: () => void;
}

export const useTourStore = create<TourState>((set) => ({
  propertyId: null,
  selectedDate: null,
  selectedTime: null,
  message: "I'm looking forward to tour with you",
  name: '',
  email: '',
  phone: '',

  setPropertyId: (id) => set({ propertyId: id }),
  setDate: (date) => set({ selectedDate: date }),
  setTime: (time) => set({ selectedTime: time }),
  setContactInfo: (info) => set({ ...info }),
  reset: () => set({
    propertyId: null,
    selectedDate: null,
    selectedTime: null,
    message: "I'm looking forward to tour with you",
    name: '',
    email: '',
    phone: '',
  }),
}));
