
import React, { useState, useCallback, useRef, forwardRef, useImperativeHandle, useEffect } from "react";
import { View, Dimensions, StyleSheet } from "react-native";
import {
  Canvas,
  Image,
  Path,
  Rect,
  useImage,
  Group,
  useCanvasRef,
  Circle,
  Paint,
  Blend,
  Skia,
} from "@shopify/react-native-skia";
import {
  Gesture,
  GestureDetector,
  GestureUpdateEvent,
  PanGestureHandlerEventPayload,
} from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CANVAS_SIZE = SCREEN_WIDTH;
const MIN_CROP_SIZE = 80;
const CROP_HANDLE_SIZE = 26;

export type CropRect = {
  originX: number;
  originY: number;
  width: number;
  height: number;
};

export type CropSelection = {
  originalRect: CropRect;
  displayRect: CropRect;
};

export type Stroke = {
  id: string;
  path: string;
  mode: "erase" | "restore";
  brushSize: number;
};

export type EraserCanvasRef = {
  snapshot: () => Promise<string | null>;
  getCropRect: () => CropRect | null;
  getCropSelection: () => CropSelection | null;
};

type EraserCanvasProps = {
  sourceUri: string;
  backgroundUri?: string;
  backgroundColor?: string;
  brushSize: number;
  mode: "erase" | "restore" | "crop";
  strokes: Stroke[];
  onStrokesChange: (strokes: Stroke[]) => void;
};

const EraserCanvas = forwardRef<EraserCanvasRef, EraserCanvasProps>(
  function EraserCanvas(
    {
      sourceUri,
      backgroundUri,
      backgroundColor,
      brushSize,
      mode,
      strokes,
      onStrokesChange,
    },
    ref
  ) {
    const [currentPath, setCurrentPath] = useState<string>("");
    const [cursorPosition, setCursorPosition] = useState<{ x: number; y: number } | null>(null);
    const [cropRect, setCropRect] = useState<CropRect | null>(null);
    const image = useImage(sourceUri);
    const backgroundImage = useImage(backgroundUri);
    const canvasRef = useCanvasRef();
    const exportCanvasRef = useCanvasRef();

    // Calculate image fit dimensions and offsets (fit="contain")
    let imageWidth = 0;
    let imageHeight = 0;
    let imageScale = 1;
    let displayedWidth = 0;
    let displayedHeight = 0;
    let imageOffsetX = 0;
    let imageOffsetY = 0;

    if (image) {
      imageWidth = image.width();
      imageHeight = image.height();
      imageScale = Math.min(
        CANVAS_SIZE / imageWidth,
        CANVAS_SIZE / imageHeight
      );
      displayedWidth = imageWidth * imageScale;
      displayedHeight = imageHeight * imageScale;
      imageOffsetX = (CANVAS_SIZE - displayedWidth) / 2;
      imageOffsetY = (CANVAS_SIZE - displayedHeight) / 2;
    }

    // Transform values for preview only
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const scale = useSharedValue(1);
    const startScale = useSharedValue(1);
    const startX = useSharedValue(0);
    const startY = useSharedValue(0);
    const isDrawing = useSharedValue(false);
    const isDragging = useSharedValue(false);
    const currentPathRef = useRef<string>("");
    const cropRectRef = useRef<CropRect | null>(null);
    const cursorX = useSharedValue(0);
    const cursorY = useSharedValue(0);
    const cropX = useSharedValue(0);
    const cropY = useSharedValue(0);
    const cropWidth = useSharedValue(CANVAS_SIZE);
    const cropHeight = useSharedValue(CANVAS_SIZE);
    const cropStartX = useSharedValue(0);
    const cropStartY = useSharedValue(0);
    const cropStartWidth = useSharedValue(0);
    const cropStartHeight = useSharedValue(0);
    const cropTouchStartX = useSharedValue(0);
    const cropTouchStartY = useSharedValue(0);
    const cropAction = useSharedValue(0);
    
    // Shared values for image dimensions so we can access them in worklets
    const imageLoaded = useSharedValue(false);
    const imageOffsetXShared = useSharedValue(0);
    const imageOffsetYShared = useSharedValue(0);
    const displayedWidthShared = useSharedValue(0);
    const displayedHeightShared = useSharedValue(0);
    
    // Update shared values when image dimensions change
    useEffect(() => {
      if (image) {
        imageOffsetXShared.value = imageOffsetX;
        imageOffsetYShared.value = imageOffsetY;
        displayedWidthShared.value = displayedWidth;
        displayedHeightShared.value = displayedHeight;
        imageLoaded.value = true;
      } else {
        imageLoaded.value = false;
      }
    }, [image, imageOffsetX, imageOffsetY, displayedWidth, displayedHeight, imageOffsetXShared, imageOffsetYShared, displayedWidthShared, displayedHeightShared, imageLoaded]);

    // Calculate scale factor from display to original
    const exportScale = image ? image.width() / displayedWidth : 1;

    useEffect(() => {
      cropRectRef.current = null;
      setCropRect(null);
      setCurrentPath("");
      setCursorPosition(null);
    }, [sourceUri]);

    useEffect(() => {
      if (!image || cropRect) return;

      const initialCropRect = {
        originX: imageOffsetX,
        originY: imageOffsetY,
        width: displayedWidth,
        height: displayedHeight,
      };

      cropRectRef.current = initialCropRect;
      cropX.value = initialCropRect.originX;
      cropY.value = initialCropRect.originY;
      cropWidth.value = initialCropRect.width;
      cropHeight.value = initialCropRect.height;
      setCropRect(initialCropRect);
    }, [cropRect, cropHeight, cropWidth, cropX, cropY, displayedHeight, displayedWidth, image, imageOffsetX, imageOffsetY]);

    const syncCropRect = useCallback((nextCropRect: CropRect) => {
      cropRectRef.current = nextCropRect;
      setCropRect(nextCropRect);
    }, []);
    
    useImperativeHandle(ref, () => ({
      snapshot: async () => {
        console.log("EraserCanvas snapshot called. Current strokes available for export:", strokes.length, strokes);
        if (!image) return null;
        
        const result = await exportCanvasRef.current?.makeImageSnapshot();
        return result?.encodeToBase64() || null;
      },
      getCropRect: () => {
        if (!image || !cropRectRef.current) return null;

        const rect = cropRectRef.current;
        const originX = Math.max(0, (rect.originX - imageOffsetX) * exportScale);
        const originY = Math.max(0, (rect.originY - imageOffsetY) * exportScale);
        const width = Math.min(image.width() - originX, rect.width * exportScale);
        const height = Math.min(image.height() - originY, rect.height * exportScale);

        return {
          originX: Math.round(originX),
          originY: Math.round(originY),
          width: Math.max(1, Math.round(width)),
          height: Math.max(1, Math.round(height)),
        };
      },
      getCropSelection: () => {
        if (!image || !cropRectRef.current) return null;

        const rect = cropRectRef.current;
        const originX = Math.max(0, (rect.originX - imageOffsetX) * exportScale);
        const originY = Math.max(0, (rect.originY - imageOffsetY) * exportScale);
        const width = Math.min(image.width() - originX, rect.width * exportScale);
        const height = Math.min(image.height() - originY, rect.height * exportScale);

        return {
          displayRect: rect,
          originalRect: {
            originX: Math.round(originX),
            originY: Math.round(originY),
            width: Math.max(1, Math.round(width)),
            height: Math.max(1, Math.round(height)),
          },
        };
      },
    }));

    // Update current path in JS thread
    const updateCurrentPath = useCallback((path: string, x: number, y: number) => {
      setCurrentPath(path);
      setCursorPosition({ x, y });
      console.log("Mapped coordinates:", { x, y });
    }, []);

    // Add new stroke to list in JS thread
    const addStroke = useCallback((path: string) => {
      console.log("Adding stroke:", path);
      const strokeMode: Stroke["mode"] = mode === "crop" ? "erase" : mode;
      const newStrokes = [
        ...strokes,
        {
          id: Date.now().toString(),
          path,
          mode: strokeMode,
          brushSize,
        },
      ];
      onStrokesChange(newStrokes);
      setCurrentPath("");
      setCursorPosition(null);
      console.log("Strokes after adding:", newStrokes.length);
    }, [strokes, mode, brushSize, onStrokesChange]);

    const onGestureStart = useCallback(
      (event: GestureUpdateEvent<PanGestureHandlerEventPayload>) => {
        "worklet";
        if (isDrawing.value || isDragging.value) return;

        // Step 1: Convert touch coordinates to canvas coordinates (account for preview zoom/pan)
        const canvasX = (event.x - translateX.value) / scale.value;
        const canvasY = (event.y - translateY.value) / scale.value;

        if (mode === "crop") {
          // Wait until image is loaded before allowing crop
          if (!imageLoaded.value) return;
          
          const right = cropX.value + cropWidth.value;
          const bottom = cropY.value + cropHeight.value;
          const nearLeft = Math.abs(canvasX - cropX.value) <= CROP_HANDLE_SIZE;
          const nearRight = Math.abs(canvasX - right) <= CROP_HANDLE_SIZE;
          const nearTop = Math.abs(canvasY - cropY.value) <= CROP_HANDLE_SIZE;
          const nearBottom = Math.abs(canvasY - bottom) <= CROP_HANDLE_SIZE;
          const isInside =
            canvasX >= cropX.value &&
            canvasX <= right &&
            canvasY >= cropY.value &&
            canvasY <= bottom;

          cropAction.value = nearLeft && nearTop ? 1
            : nearRight && nearTop ? 2
              : nearLeft && nearBottom ? 3
                : nearRight && nearBottom ? 4
                  : isInside ? 5
                    : 0;

          cropStartX.value = cropX.value;
          cropStartY.value = cropY.value;
          cropStartWidth.value = cropWidth.value;
          cropStartHeight.value = cropHeight.value;
          cropTouchStartX.value = canvasX;
          cropTouchStartY.value = canvasY;
          return;
        }

        // Wait until image is loaded before allowing drawing
        if (!imageLoaded.value) return;
        
        isDrawing.value = true;
        const newPath = `M${canvasX},${canvasY}`;
        currentPathRef.current = newPath;
        cursorX.value = canvasX;
        cursorY.value = canvasY;

        runOnJS(updateCurrentPath)(newPath, canvasX, canvasY);
      },
      [
        cropAction,
        cropHeight,
        cropStartHeight,
        cropStartWidth,
        cropStartX,
        cropStartY,
        cropTouchStartX,
        cropTouchStartY,
        cropWidth,
        cropX,
        cropY,
        cursorX,
        cursorY,
        isDragging,
        isDrawing,
        mode,
        scale,
        translateX,
        translateY,
        updateCurrentPath,
        imageLoaded,
      ]
    );

    const onGestureUpdate = useCallback(
      (event: GestureUpdateEvent<PanGestureHandlerEventPayload>) => {
        "worklet";
        const canvasX = (event.x - translateX.value) / scale.value;
        const canvasY = (event.y - translateY.value) / scale.value;

        if (mode === "crop") {
          if (!imageLoaded.value) return;
          const dx = canvasX - cropTouchStartX.value;
          const dy = canvasY - cropTouchStartY.value;
          const imageLeft = imageOffsetXShared.value;
          const imageTop = imageOffsetYShared.value;
          const imageRight = imageOffsetXShared.value + displayedWidthShared.value;
          const imageBottom = imageOffsetYShared.value + displayedHeightShared.value;
          let nextX = cropStartX.value;
          let nextY = cropStartY.value;
          let nextWidth = cropStartWidth.value;
          let nextHeight = cropStartHeight.value;

          if (cropAction.value === 1) {
            nextX = Math.min(cropStartX.value + dx, cropStartX.value + cropStartWidth.value - MIN_CROP_SIZE);
            nextY = Math.min(cropStartY.value + dy, cropStartY.value + cropStartHeight.value - MIN_CROP_SIZE);
            nextWidth = cropStartWidth.value + (cropStartX.value - nextX);
            nextHeight = cropStartHeight.value + (cropStartY.value - nextY);
          } else if (cropAction.value === 2) {
            nextY = Math.min(cropStartY.value + dy, cropStartY.value + cropStartHeight.value - MIN_CROP_SIZE);
            nextWidth = Math.max(MIN_CROP_SIZE, cropStartWidth.value + dx);
            nextHeight = cropStartHeight.value + (cropStartY.value - nextY);
          } else if (cropAction.value === 3) {
            nextX = Math.min(cropStartX.value + dx, cropStartX.value + cropStartWidth.value - MIN_CROP_SIZE);
            nextWidth = cropStartWidth.value + (cropStartX.value - nextX);
            nextHeight = Math.max(MIN_CROP_SIZE, cropStartHeight.value + dy);
          } else if (cropAction.value === 4) {
            nextWidth = Math.max(MIN_CROP_SIZE, cropStartWidth.value + dx);
            nextHeight = Math.max(MIN_CROP_SIZE, cropStartHeight.value + dy);
          } else if (cropAction.value === 5) {
            nextX = cropStartX.value + dx;
            nextY = cropStartY.value + dy;
          } else {
            return;
          }

          nextWidth = Math.min(nextWidth, imageRight - nextX);
          nextHeight = Math.min(nextHeight, imageBottom - nextY);
          nextX = Math.max(imageLeft, Math.min(nextX, imageRight - nextWidth));
          nextY = Math.max(imageTop, Math.min(nextY, imageBottom - nextHeight));
          nextWidth = Math.max(MIN_CROP_SIZE, Math.min(nextWidth, imageRight - nextX));
          nextHeight = Math.max(MIN_CROP_SIZE, Math.min(nextHeight, imageBottom - nextY));

          cropX.value = nextX;
          cropY.value = nextY;
          cropWidth.value = nextWidth;
          cropHeight.value = nextHeight;

          runOnJS(syncCropRect)({
            originX: nextX,
            originY: nextY,
            width: nextWidth,
            height: nextHeight,
          });
          return;
        }

        if (!isDrawing.value) {
          // Pan gesture for moving the preview
          isDragging.value = true;
          translateX.value = startX.value + event.translationX;
          translateY.value = startY.value + event.translationY;
          return;
        }

        if (!imageLoaded.value) return;
        
        const updatedPath = `${currentPathRef.current} L${canvasX},${canvasY}`;
        currentPathRef.current = updatedPath;
        cursorX.value = canvasX;
        cursorY.value = canvasY;
        runOnJS(updateCurrentPath)(updatedPath, canvasX, canvasY);
      },
      [
        cropAction,
        cropHeight,
        cropStartHeight,
        cropStartWidth,
        cropStartX,
        cropStartY,
        cropTouchStartX,
        cropTouchStartY,
        cropWidth,
        cropX,
        cropY,
        cursorX,
        cursorY,
        isDragging,
        isDrawing,
        mode,
        scale,
        startX,
        startY,
        syncCropRect,
        translateX,
        translateY,
        updateCurrentPath,
        imageLoaded,
        imageOffsetXShared,
        imageOffsetYShared,
        displayedWidthShared,
        displayedHeightShared,
      ]
    );

    const onGestureEnd = useCallback(() => {
      "worklet";
      if (mode === "crop") {
        cropAction.value = 0;
        return;
      }

      if (isDrawing.value) {
        isDrawing.value = false;
        if (currentPathRef.current) {
          runOnJS(addStroke)(currentPathRef.current);
          currentPathRef.current = "";
        }
      }
      if (isDragging.value) {
        isDragging.value = false;
        startX.value = translateX.value;
        startY.value = translateY.value;
      }
    }, [addStroke, cropAction, isDragging, isDrawing, mode, translateX, translateY, startX, startY]);

    // Pinch to zoom (preview only)
    const pinchGesture = Gesture.Pinch()
      .onStart(() => {
        "worklet";
        startScale.value = scale.value;
      })
      .onUpdate((event) => {
        "worklet";
        scale.value = Math.min(Math.max(startScale.value * event.scale, 0.5), 10);
      })
      .onEnd(() => {
        "worklet";
        startScale.value = scale.value;
      });

    const panGesture = Gesture.Pan()
      .minPointers(1)
      .maxPointers(1)
      .onStart(onGestureStart)
      .onUpdate(onGestureUpdate)
      .onEnd(onGestureEnd);

    const dragGesture = Gesture.Pan()
      .minPointers(2)
      .onStart(() => {
        "worklet";
        startX.value = translateX.value;
        startY.value = translateY.value;
      })
      .onUpdate((event) => {
        "worklet";
        translateX.value = startX.value + event.translationX;
        translateY.value = startY.value + event.translationY;
      })
      .onEnd(() => {
        "worklet";
        startX.value = translateX.value;
        startY.value = translateY.value;
      });

    const composedGesture = Gesture.Simultaneous(
      mode === "crop" ? Gesture.Tap() : pinchGesture,
      Gesture.Race(panGesture, dragGesture)
    );

    // Generate checkerboard background as Skia rects
    const checkerboard = [];
    for (let i = 0; i < Math.ceil(CANVAS_SIZE / 20); i++) {
      for (let j = 0; j < Math.ceil(CANVAS_SIZE / 20); j++) {
        checkerboard.push({
          x: j * 20,
          y: i * 20,
          color: (i + j) % 2 === 0 ? "#e0e0e0" : "#f0f0f0",
        });
      }
    }

    // Animated style for preview transforms
    const animatedStyle = useAnimatedStyle(() => {
      return {
        transform: [
          { translateX: translateX.value },
          { translateY: translateY.value },
          { scale: scale.value },
        ],
      };
    });

    // Debug logs
  console.log("EraserCanvas received mode:", mode);
  console.log("EraserCanvas received strokes array length:", strokes.length);
  console.log("EraserCanvas strokes:", strokes);

    return (
      <View style={styles.container}>
        {/* Hidden export canvas */}
        {image && (
          <Canvas
            style={{
              position: "absolute",
              width: image.width(),
              height: image.height(),
              opacity: 0,
              pointerEvents: "none",
            }}
            ref={exportCanvasRef}
          >
            <Group
              layer={
                <Paint>
                  {/* This ensures we start with a transparent layer */}
                </Paint>
              }
            >
              {/* Background (image or color) first */}
              {backgroundImage ? (
                <Image
                  image={backgroundImage}
                  x={0}
                  y={0}
                  width={image.width()}
                  height={image.height()}
                  fit="cover"
                />
              ) : backgroundColor ? (
                <Rect
                  x={0}
                  y={0}
                  width={image.width()}
                  height={image.height()}
                  color={backgroundColor}
                />
              ) : null}

              {/* Original image on top */}
              <Image
                image={image}
                x={0}
                y={0}
                width={image.width()}
                height={image.height()}
              />

              {/* Erase strokes */}
              {strokes
                .filter(stroke => stroke.mode === "erase")
                .map(stroke => {
                  // Transform path to export coordinates
                  const scaledPath = Skia.Path.MakeFromSVGString(stroke.path);
                  if (!scaledPath) {
                    console.warn("Invalid path, skipping:", stroke.path);
                    return null;
                  }
                  try {
                    const matrix = Skia.Matrix();
                    matrix.scale(exportScale, exportScale);
                    matrix.postTranslate(-imageOffsetX * exportScale, -imageOffsetY * exportScale);
                    scaledPath.transform(matrix);
                    return (
                      <Path
                        key={stroke.id}
                        path={scaledPath.toSVGString()}
                        color="black"
                        style="stroke"
                        strokeWidth={stroke.brushSize * exportScale}
                        strokeCap="round"
                        strokeJoin="round"
                        blendMode="clear"
                      />
                    );
                  } catch (err) {
                    console.error("Error transforming path:", err);
                    return null;
                  }
                })}
            </Group>
          </Canvas>
        )}

        {/* Preview with zoom/pan */}
        <GestureDetector gesture={composedGesture}>
          <Animated.View style={[styles.container, animatedStyle]}>
            <Canvas style={styles.canvas} ref={canvasRef}>
              {/* 1. Draw background/checkerboard first */}
              {checkerboard.map(({ x, y, color }, index) => (
                <Rect
                  key={`checker-${index}`}
                  x={x}
                  y={y}
                  width={20}
                  height={20}
                  color={color}
                />
              ))}

              {backgroundImage ? (
                <Image
                  image={backgroundImage}
                  x={0}
                  y={0}
                  width={CANVAS_SIZE}
                  height={CANVAS_SIZE}
                  fit="cover"
                />
              ) : backgroundColor ? (
                <Rect
                  x={0}
                  y={0}
                  width={CANVAS_SIZE}
                  height={CANVAS_SIZE}
                  color={backgroundColor}
                />
              ) : null}

              {image && (
                <Group
                  layer={
                    <Paint>
                      <Blend mode="srcOver" />
                    </Paint>
                  }
                >
                  <Image
                    image={image}
                    x={imageOffsetX}
                    y={imageOffsetY}
                    width={displayedWidth}
                    height={displayedHeight}
                  />

                  {strokes
                    .filter(stroke => stroke.mode === "erase")
                    .map(stroke => (
                      <Path
                        key={stroke.id}
                        path={stroke.path}
                        color="black"
                        style="stroke"
                        strokeWidth={stroke.brushSize}
                        strokeCap="round"
                        strokeJoin="round"
                        blendMode="clear"
                      />
                    ))}

                  {currentPath && mode === "erase" && (
                    <Path
                      key="current"
                      path={currentPath}
                      color="black"
                      style="stroke"
                      strokeWidth={brushSize}
                      strokeCap="round"
                      strokeJoin="round"
                      blendMode="clear"
                    />
                  )}
                </Group>
              )}

              {/* Debug red cursor */}
              {cursorPosition && (
                <Circle
                  cx={cursorPosition.x}
                  cy={cursorPosition.y}
                  r={brushSize / 2}
                  color="red"
                  style="stroke"
                  strokeWidth={2}
                />
              )}

              {mode === "crop" && cropRect && (
                <>
                  <Rect
                    x={0}
                    y={0}
                    width={CANVAS_SIZE}
                    height={cropRect.originY}
                    color="rgba(15, 23, 42, 0.42)"
                  />
                  <Rect
                    x={0}
                    y={cropRect.originY + cropRect.height}
                    width={CANVAS_SIZE}
                    height={CANVAS_SIZE - (cropRect.originY + cropRect.height)}
                    color="rgba(15, 23, 42, 0.42)"
                  />
                  <Rect
                    x={0}
                    y={cropRect.originY}
                    width={cropRect.originX}
                    height={cropRect.height}
                    color="rgba(15, 23, 42, 0.42)"
                  />
                  <Rect
                    x={cropRect.originX + cropRect.width}
                    y={cropRect.originY}
                    width={CANVAS_SIZE - (cropRect.originX + cropRect.width)}
                    height={cropRect.height}
                    color="rgba(15, 23, 42, 0.42)"
                  />
                  <Rect
                    x={cropRect.originX}
                    y={cropRect.originY}
                    width={cropRect.width}
                    height={cropRect.height}
                    color="#FFFFFF"
                    style="stroke"
                    strokeWidth={2}
                  />
                  {[
                    [cropRect.originX, cropRect.originY],
                    [cropRect.originX + cropRect.width, cropRect.originY],
                    [cropRect.originX, cropRect.originY + cropRect.height],
                    [cropRect.originX + cropRect.width, cropRect.originY + cropRect.height],
                  ].map(([cx, cy], index) => (
                    <Circle
                      key={`crop-handle-${index}`}
                      cx={cx}
                      cy={cy}
                      r={7}
                      color="#1F4FFF"
                    />
                  ))}
                </>
              )}
            </Canvas>
          </Animated.View>
        </GestureDetector>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
  },
  canvas: {
    flex: 1,
  },
});

export default EraserCanvas;
