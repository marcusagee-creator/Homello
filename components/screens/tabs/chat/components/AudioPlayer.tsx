import React, { useState, useMemo, useEffect } from "react";
import { View, Pressable } from "react-native";
import {
  useAudioPlayer,
  useAudioPlayerStatus,
  setAudioModeAsync,
} from "expo-audio";
import { Play, Pause } from "lucide-react-native";
import Slider from "@ptomasroos/react-native-multi-slider";
import CustomText from "@/components/text/CustomText";
import useScreenSize from "@/hooks/useScreenSize";

interface AudioPlayerProps {
  uri: string;
  duration?: number;
  isMe: boolean;
}

const AudioPlayer = ({ uri, duration, isMe }: AudioPlayerProps) => {
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);
  const { wp } = useScreenSize();
  const [sliderWidth, setSliderWidth] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Ensure audio mode is correct for playback
    setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
      interruptionMode: "mixWithOthers",
    }).catch((err) => console.log("Failed to set audio mode:", err));
  }, []);

  const totalDuration = status.duration || (duration ? duration / 1000 : 0);
  const position = status.currentTime;

  const togglePlayback = async () => {
    try {
      if (status.playing) {
        player.pause();
      } else {
        // Ensure audio mode is correct before playing
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
          interruptionMode: "mixWithOthers",
        });

        if (position >= totalDuration && totalDuration > 0) {
          player.seekTo(0);
        }
        player.play();
      }
    } catch (err) {
      console.log("Playback error:", err);
    }
  };

  const onSliderChange = (values: number[]) => {
    // Only update UI while dragging
  };

  const onSliderSeek = (values: number[]) => {
    const newPos = values[0];
    player.seekTo(newPos);
    setIsDragging(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const selectedStyle = useMemo(
    () => ({ backgroundColor: isMe ? "white" : "black" }),
    [isMe],
  );
  const unselectedStyle = useMemo(
    () => ({
      backgroundColor: isMe ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.1)",
    }),
    [isMe],
  );

  const trackStyle = useMemo(() => ({ height: 4, borderRadius: 2 }), []);
  const markerStyle = useMemo(
    () => ({
      height: 16,
      width: 16,
      borderRadius: 8,
      backgroundColor: isMe ? "white" : "black",
      borderWidth: 0,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
      elevation: 3,
    }),
    [isMe],
  );

  return (
    <View
      style={{
        width: wp(55),
      }}
      className="flex-row items-center py-1"
    >
      <Pressable
        onPress={togglePlayback}
        testID="play-pause-button"
        className="w-8 h-8 rounded-full items-center justify-center bg-white"
      >
        {status.playing ? (
          <Pause
            size={16}
            color={isMe ? "#0062FF" : "black"}
            fill={isMe ? "#0062FF" : "black"}
          />
        ) : (
          <Play
            size={16}
            color={isMe ? "#0062FF" : "black"}
            fill={isMe ? "#0062FF" : "black"}
            className="ml-1"
          />
        )}
      </Pressable>

      <View className=" pl-2 justify-center flex-1">
        <View
          className="items-center justify-center flex-1"
          onLayout={(e) => setSliderWidth(e.nativeEvent.layout.width)}
        >
          {sliderWidth > 0 && (
            <Slider
              values={[position]}
              min={0}
              max={totalDuration || 100}
              step={1}
              onValuesChange={onSliderChange}
              onValuesChangeStart={() => setIsDragging(true)}
              onValuesChangeFinish={onSliderSeek}
              sliderLength={sliderWidth - 18}
              selectedStyle={selectedStyle}
              unselectedStyle={unselectedStyle}
              trackStyle={trackStyle}
              markerStyle={markerStyle}
            />
          )}
        </View>
      </View>

      <CustomText
        size={12}
        className={`${isMe ? "text-white/90" : "text-gray-500"} min-w-[35px] text-right`}
      >
        {formatTime(totalDuration)}
      </CustomText>
    </View>
  );
};

export default AudioPlayer;
