import * as ImageManipulator from "expo-image-manipulator";

export const toBase64 = async (uri: string) => {
  const result = await ImageManipulator.manipulateAsync(uri, [], {
    base64: true,
    compress: 0.7,
    format: ImageManipulator.SaveFormat.JPEG,
  });
  return result.base64 ?? "";
};
