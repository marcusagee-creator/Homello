import React, { useState, useEffect } from "react";
import {
  View,
  Pressable,
  TextInput,
  StyleSheet,
  ScrollView,
} from "react-native";
import PlusIcon from "@/assets/icons/chat/PlusIcon";
import VoiceNoteIcon from "@/assets/icons/chat/VoiceNoteIcon";
import SendIcon from "@/assets/icons/chat/SendIcon";
import GalleryIcon from "@/assets/icons/chat/GalleryIcon";
import DocumentIcon from "@/assets/icons/chat/DocumentIcon";
import CustomText from "@/components/text/CustomText";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  withSpring,
} from "react-native-reanimated";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { X, Loader2, Trash2, Check } from "lucide-react-native";
import {
  useAudioRecorder,
  AudioModule,
  RecordingPresets,
  useAudioRecorderState,
  setAudioModeAsync,
} from "expo-audio";

const WaveformBar = ({ height }: { height: number }) => {
  const animatedHeight = useSharedValue(4);

  useEffect(() => {
    // Standardize height to be between 4 and 32 like WhatsApp
    // height is usually 0 to 1.0 from the metering
    const targetHeight = 4 + height * 28;
    animatedHeight.value = withSpring(targetHeight, {
      damping: 20,
      stiffness: 200,
    });
  }, [height]);

  const style = useAnimatedStyle(() => ({
    height: animatedHeight.value,
  }));

  return (
    <Animated.View
      style={[style]}
      className="w-[2.5px] bg-black rounded-full mx-[1.5px]"
    />
  );
};

const LoadingIcon = () => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  return (
    <Animated.View style={animatedStyle}>
      <Loader2 size={14} color="#5B5B5B" />
    </Animated.View>
  );
};

interface Attachment {
  id: string;
  uri: string;
  name: string;
  type: "image" | "file" | "audio";
  status: "uploading" | "done" | "error";
  progress?: number;
  duration?: number;
}

interface MessageInputProps {
  message: string;
  onMessageChange: (text: string) => void;
  onSend: (attachments?: Attachment[]) => void;
  onPlusPress?: () => void;
  bottomInset?: number;
  disabled?: boolean;
}

const MessageInput = ({
  message,
  onMessageChange,
  onSend,
  onPlusPress,
  disabled = false,
}: MessageInputProps) => {
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const [isPreparing, setIsPreparing] = useState(false);

  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    isMeteringEnabled: true,
  });
  const recorderState = useAudioRecorderState(recorder, 100);

  const isRecording = recorderState.isRecording;

  useEffect(() => {
    if (isRecording) {
      setRecordingDuration(recorderState.durationMillis);
      if (recorderState.metering !== undefined) {
        const db = recorderState.metering;
        const normalized = Math.max(0, (db + 60) / 60);
        setLevels((prev) => [...prev.slice(-45), normalized]);
      }
    }
  }, [isRecording, recorderState.durationMillis, recorderState.metering]);

  const hasText = message.trim().length > 0 || attachments.length > 0;

  const toggleAttachmentMenu = () => {
    setShowAttachmentMenu(!showAttachmentMenu);
    onPlusPress?.();
  };

  const handleSend = () => {
    if (isRecording) {
      stopRecording(true);
      return;
    }
    onSend(attachments);
    setAttachments([]);
    setShowAttachmentMenu(false);
  };

  const startRecording = async () => {
    if (isPreparing || isRecording) return;
    try {
      const { status } = await AudioModule.requestRecordingPermissionsAsync();
      if (status !== "granted") return;

      setIsPreparing(true);
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        interruptionMode: "doNotMix",
      });

      await recorder.prepareToRecordAsync();
      recorder.record();
      setLevels([]);
    } catch (err) {
      console.log("Failed to start recording", err);
    } finally {
      setIsPreparing(false);
    }
  };

  const stopRecording = async (shouldSend: boolean = false) => {
    try {
      await recorder.stop();
      const uri = recorder.uri;
      const duration = recordingDuration;

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
        interruptionMode: "mixWithOthers",
      });

      setRecordingDuration(0);
      setLevels([]);

      if (shouldSend && uri) {
        const id = Math.random().toString(36).substring(7);
        const newVn: Attachment = {
          id,
          uri,
          name: `VoiceNote-${Date.now()}.m4a`,
          type: "audio",
          status: "done",
          duration,
        };
        onSend([newVn]);
      }
    } catch (err) {
      console.log("Failed to stop recording", err);
    }
  };

  const cancelRecording = () => {
    stopRecording(false);
  };

  const formatTime = (millis: number) => {
    const minutes = Math.floor(millis / 60000);
    const seconds = ((millis % 60000) / 1000).toFixed(0);
    return `${minutes}:${Number(seconds) < 10 ? "0" : ""}${seconds}`;
  };

  const simulateUpload = (id: string) => {
    setTimeout(() => {
      setAttachments((current) =>
        current.map((att) =>
          att.id === id ? { ...att, status: "done" } : att,
        ),
      );
    }, 2000);
  };

  const handlePhotoPress = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      const newAttachments: Attachment[] = result.assets.map((asset) => {
        const id = asset.assetId || Math.random().toString(36).substring(7);
        simulateUpload(id);
        return {
          id,
          uri: asset.uri,
          name: asset.fileName || "image.jpg",
          type: "image",
          status: "uploading",
        };
      });
      setAttachments([...attachments, ...newAttachments]);
      setShowAttachmentMenu(false);
    }
  };

  const handleFilePress = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      type: "*/*",
    });

    if (!result.canceled) {
      const newAttachments: Attachment[] = result.assets.map((asset) => {
        const id = Math.random().toString(36).substring(7);
        simulateUpload(id);
        return {
          id,
          uri: asset.uri,
          name: asset.name,
          type: "file",
          status: "uploading",
        };
      });
      setAttachments([...attachments, ...newAttachments]);
      setShowAttachmentMenu(false);
    }
  };

  const handleSendOrRecord = () => {
    if (hasText) {
      handleSend();
    } else if (!isRecording) {
      startRecording();
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter((a) => a.id !== id));
  };

  return (
    <View className="bg-white border-t border-black/10">
      {!disabled && attachments.length > 0 && (
        <View className="px-4 pt-3">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row"
          >
            {attachments.map((attachment) => (
              <View
                key={attachment.id}
                className="bg-black/[4%] rounded-full px-3 py-1.5 mr-2 flex-row items-center border border-black/5"
              >
                <CustomText
                  numberOfLines={1}
                  className="text-black/60 text-[14px] max-w-[120px]"
                >
                  {attachment.name}
                </CustomText>
                <Pressable
                  onPress={() => removeAttachment(attachment.id)}
                  className="ml-2"
                >
                  {attachment.status === "uploading" ? (
                    <LoadingIcon />
                  ) : (
                    <X size={14} color="#5B5B5B" />
                  )}
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {!disabled && showAttachmentMenu && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          className="absolute bottom-[100%] left-4 mb-2 z-50"
        >
          <View
            style={styles.menuContainer}
            className="bg-white border border-black/10 rounded-[16px] p-4 w-40"
          >
            <Pressable
              className="flex-row items-center mb-4 active:opacity-70"
              onPress={handlePhotoPress}
            >
              <GalleryIcon size={24} color="#5B5B5B" />
              <CustomText className="ml-3 text-black/60 text-[17px]">
                Photo
              </CustomText>
            </Pressable>
            <Pressable
              className="flex-row items-center active:opacity-70"
              onPress={handleFilePress}
            >
              <DocumentIcon size={24} color="#5B5B5B" />
              <CustomText className="ml-3 text-black/60 text-[17px]">
                File
              </CustomText>
            </Pressable>
          </View>
        </Animated.View>
      )}

      <View className="px-4 pt-3 pb-4">
        {!disabled && isRecording ? (
          <Animated.View
            entering={FadeIn.duration(200)}
            className="flex-row items-center mb-4"
          >
            <View className="flex-1 flex-row items-center bg-[#E2E5EA7A]/[48%] rounded-[12px] px-4 py-3 h-[48px]">
              <View className="flex-1 flex-row items-center justify-end overflow-hidden">
                {levels.map((level, i) => (
                  <WaveformBar key={i} height={level} />
                ))}
              </View>
              <CustomText
                className="ml-3 text-black/60 font-medium w-10 text-right"
                size={14}
              >
                {formatTime(recordingDuration)}
              </CustomText>
            </View>
            <Pressable
              onPress={cancelRecording}
              className="ml-2 w-[48px] h-[48px] items-center justify-center bg-[#E2E5EA7A]/[48%] rounded-[12px]"
            >
              <Trash2 size={22} color="#000" />
            </Pressable>
            <Pressable
              onPress={() => handleSend()}
              className="ml-2 w-[48px]  h-[48px] items-center justify-center bg-[#0039FF12]/[7%] rounded-[12px]"
            >
              <Check size={22} color="#0039FF" />
            </Pressable>
          </Animated.View>
        ) : null}

        <View className="flex-row items-center">
          <View className="flex-1 flex-row items-center border border-black/10 rounded-full px-4 py-3">
            <Pressable
              onPress={toggleAttachmentMenu}
              disabled={disabled}
              className={`mr-2 w-8 h-8 items-center justify-center rounded-full ${
                showAttachmentMenu ? "bg-black/[6%]" : "bg-transparent"
              } ${disabled ? "opacity-50" : ""}`}
            >
              <PlusIcon
                size={20}
                color="#5B5B5B"
                style={{
                  transform: [
                    { rotate: showAttachmentMenu ? "45deg" : "0deg" },
                  ],
                }}
              />
            </Pressable>
            <TextInput
              className="flex-1 text-[16px] text-gray-900 py-1"
              placeholder="Type your message..."
              placeholderTextColor="#9CA3AF"
              value={message}
              onChangeText={onMessageChange}
              multiline
              onFocus={() => setShowAttachmentMenu(false)}
              editable={!disabled}
            />
          </View>

          <Pressable
            onPress={handleSendOrRecord}
            disabled={disabled || (!hasText && isRecording) || isPreparing}
            className={`ml-3 w-12 h-12 rounded-full items-center justify-center ${
              hasText ? "bg-primary" : (isRecording || isPreparing) ? "bg-black/20" : "bg-black"
            } ${disabled ? "opacity-50" : ""}`}
          >
            {hasText ? (
              <SendIcon size={20} color="white" />
            ) : (
              <VoiceNoteIcon size={24} color="white" />
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  menuContainer: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
});

export default MessageInput;
