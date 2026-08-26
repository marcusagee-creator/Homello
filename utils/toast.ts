import Toast from "react-native-toast-message";

type ToastOptions = {
  text1?: string;
  text2?: string;
  position?: "top" | "bottom";
  visibilityTime?: number;
};

export const toastSuccess = (message: string, options?: Omit<ToastOptions, "text1">) => {
  Toast.show({
    type: "success",
    text1: message,
    ...options,
  });
};

export const toastError = (message: string, options?: Omit<ToastOptions, "text1">) => {
  Toast.show({
    type: "error",
    text1: message,
    ...options,
  });
};

export const toastInfo = (message: string, options?: Omit<ToastOptions, "text1">) => {
  Toast.show({
    type: "info",
    text1: message,
    ...options,
  });
};

export const toast = {
  success: toastSuccess,
  error: toastError,
  info: toastInfo,
  show: Toast.show,
  hide: Toast.hide,
};
