import React, { useState, useRef } from 'react'
import { View, Text, TouchableOpacity, Alert, Dimensions, ActivityIndicator, Image } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import * as FileSystem from 'expo-file-system/legacy'
import * as ImageManipulator from 'expo-image-manipulator'
import { useFurniturePreviewStore } from '@/store'
import EraserCanvas, { Stroke, EraserCanvasRef } from '../custom/EraserCanvas'
import EditorToolbar from '../custom/EditorToolbar'
import UndoRedoButtons from '../custom/UndoRedoButtons'
import BrushSettings from '../custom/BrushSettings'
import useInsets from '@/hooks/useInsets'
import client from '@/lib/ApolloClient'
import { autoCropFurnitureMutation } from '@/lib/graphql/furniturePreviewQueries'

const { width: CANVAS_SIZE } = Dimensions.get('window')
const AUTO_CROP_MAX_WIDTH = 1600
const AUTO_CROP_JPEG_QUALITY = 0.82

export default function BackgroundEraserScreen () {
  const { top } = useInsets()

  const { imageUri } = useLocalSearchParams<{
    imageUri: string
    propertyId?: string
    roomImage?: string
  }>()
  const setPendingImageUri = useFurniturePreviewStore(
    state => state.setPendingImageUri
  )
  const [currentImageUri, setCurrentImageUri] = useState(imageUri)
  const [mode, setMode] = useState<'erase' | 'restore' | 'crop'>('erase')
  const [, setStrokes] = useState<Stroke[]>([])
  const [history, setHistory] = useState<Stroke[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [brushSize, setBrushSize] = useState(30)
  const [showBrushSettings, setShowBrushSettings] = useState(false)
  const [isAutoCropping, setIsAutoCropping] = useState(false)
  const [backgroundColor, setBackgroundColor] = useState<string | undefined>(undefined)
  const [backgroundUri, setBackgroundUri] = useState<string | undefined>(undefined)
  const canvasRef = useRef<EraserCanvasRef>(null)

  // Get current strokes based on history index
  const currentStrokes = history.slice(0, historyIndex + 1)

  const getImageSize = (uri: string) =>
    new Promise<{ width: number; height: number }>((resolve, reject) => {
      Image.getSize(
        uri,
        (width, height) => resolve({ width, height }),
        reject
      )
    })

  const prepareAutoCropBase64 = async (snapshotBase64: string) => {
    const fileName = `auto-crop-source-${Date.now()}.png`
    // @ts-ignore - cacheDirectory is still available in the legacy module
    const fileUri = `${FileSystem.cacheDirectory}${fileName}`

    // @ts-ignore - writeAsStringAsync is deprecated but still works
    await FileSystem.writeAsStringAsync(fileUri, snapshotBase64, {
      encoding: 'base64'
    })

    const { width } = await getImageSize(fileUri)
    const actions =
      width > AUTO_CROP_MAX_WIDTH
        ? [{ resize: { width: AUTO_CROP_MAX_WIDTH } }]
        : []

    const resized = await ImageManipulator.manipulateAsync(
      fileUri,
      actions,
      {
        base64: true,
        compress: AUTO_CROP_JPEG_QUALITY,
        format: ImageManipulator.SaveFormat.JPEG
      }
    )

    return resized.base64 ?? snapshotBase64
  }

  // Debug logs
  console.log('History strokes:', history.length)
  console.log('History index:', historyIndex)
  console.log('Active strokes (currentStrokes):', currentStrokes.length)

  const handleUndo = () => {
    if (historyIndex >= 0) {
      setHistoryIndex(historyIndex - 1)
    }
  }

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1)
    }
  }

  const handleStrokesChange = (newStrokes: Stroke[]) => {
    // When a new stroke is added, truncate history at current index
    const newHistory = newStrokes
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
    setStrokes(newHistory)
  }

  const remapStrokesForCrop = (
    sourceStrokes: Stroke[],
    cropDisplayRect: {
      originX: number
      originY: number
      width: number
      height: number
    },
    croppedImageWidth: number,
    croppedImageHeight: number
  ) => {
    const imageScale = Math.min(
      CANVAS_SIZE / croppedImageWidth,
      CANVAS_SIZE / croppedImageHeight
    )
    const displayedWidth = croppedImageWidth * imageScale
    const displayedHeight = croppedImageHeight * imageScale
    const offsetX = (CANVAS_SIZE - displayedWidth) / 2
    const offsetY = (CANVAS_SIZE - displayedHeight) / 2
    const strokeScale =
      (displayedWidth / cropDisplayRect.width +
        displayedHeight / cropDisplayRect.height) /
      2

    return sourceStrokes.map(stroke => ({
      ...stroke,
      id: `${stroke.id}-crop-${Date.now()}`,
      brushSize: stroke.brushSize * strokeScale,
      path: stroke.path.replace(
        /([ML])(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,
        (_match, command: string, rawX: string, rawY: string) => {
          const x = Number(rawX)
          const y = Number(rawY)
          const normalizedX =
            (x - cropDisplayRect.originX) / cropDisplayRect.width
          const normalizedY =
            (y - cropDisplayRect.originY) / cropDisplayRect.height
          const nextX = offsetX + normalizedX * displayedWidth
          const nextY = offsetY + normalizedY * displayedHeight

          return `${command}${nextX},${nextY}`
        }
      )
    }))
  }

  const applyCrop = async () => {
    const cropSelection = canvasRef.current?.getCropSelection()

    if (!currentImageUri || !cropSelection) {
      Alert.alert(
        'Crop unavailable',
        'Please wait for the image to load and try again.'
      )
      return
    }

    const runCrop = async () => {
      try {
        const result = await ImageManipulator.manipulateAsync(
          currentImageUri,
          [{ crop: cropSelection.originalRect }],
          {
            compress: 1,
            format: ImageManipulator.SaveFormat.PNG
          }
        )

        const remappedStrokes = remapStrokesForCrop(
          currentStrokes,
          cropSelection.displayRect,
          result.width,
          result.height
        )

        setCurrentImageUri(result.uri)
        setHistory(remappedStrokes)
        setHistoryIndex(remappedStrokes.length - 1)
        setStrokes(remappedStrokes)
        setMode('erase')
      } catch (error) {
        console.error('Crop failed:', error)
        Alert.alert('Error', 'Failed to crop image')
      }
    }

    await runCrop()
  }

  const handleSave = async () => {
    try {
      const base64 = await canvasRef.current?.snapshot()
      console.log(
        'Raw base64 export:',
        base64 ? base64.substring(0, 100) + '...' : 'null'
      )

      if (base64) {
        const fileName = `edited-furniture-${Date.now()}.png`
        // @ts-ignore - cacheDirectory is still available in the native module
        const fileUri = `${FileSystem.cacheDirectory}${fileName}`

        // @ts-ignore - writeAsStringAsync is deprecated but still works
        await FileSystem.writeAsStringAsync(fileUri, base64, {
          encoding: 'base64'
        })

        // Verify file exists
        // @ts-ignore
        const fileInfo = await FileSystem.getInfoAsync(fileUri)
        console.log('File info after saving:', fileInfo)

        console.log('Saved file to:', fileUri)
        console.log('Setting pending image uri and navigating back')

        // Set pending image uri in store
        setPendingImageUri(fileUri)

        // Navigate back
        router.back()
      }
    } catch (error) {
      console.error('Save failed:', error)
      Alert.alert('Error', 'Failed to save image')
    }
  }

  const handleAutoCrop = async () => {
    try {
      setIsAutoCropping(true)
      const base64 = await canvasRef.current?.snapshot()
      
      if (!base64) {
        Alert.alert('Error', 'Failed to get image')
        return
      }

      const autoCropBase64 = await prepareAutoCropBase64(base64)

      console.log('Auto crop payload size:', {
        originalBytes: Math.round((base64.length * 3) / 4),
        compressedBytes: Math.round((autoCropBase64.length * 3) / 4)
      })

      const result: any = await client.mutate({
        mutation: autoCropFurnitureMutation,
        variables: { imageBase64: autoCropBase64 }
      })

      const autoCropResult = result.data.autoCropFurniture
      
      if (autoCropResult.success && autoCropResult.croppedImageBase64) {
        const fileName = `auto-cropped-${Date.now()}.png`
        // @ts-ignore
        const fileUri = `${FileSystem.cacheDirectory}${fileName}`
        // @ts-ignore
        await FileSystem.writeAsStringAsync(fileUri, autoCropResult.croppedImageBase64, {
          encoding: 'base64'
        })
        setCurrentImageUri(fileUri)
        // Reset strokes since we're using a new image
        setHistory([])
        setHistoryIndex(-1)
        setStrokes([])
      } else {
        Alert.alert('Error', autoCropResult.error || 'Failed to auto crop image')
      }
    } catch (error) {
      console.error('Auto crop failed:', error)
      Alert.alert('Error', 'Failed to auto crop image')
    } finally {
      setIsAutoCropping(false)
    }
  }

  return (
    <View className='flex-1 bg-gray-50'>
      {/* Header */}
      <View
        style={{ paddingTop: top + 8 }}
        className='flex-row items-center justify-between bg-white px-5 pb-4 border-b border-gray-100'
      >
        <TouchableOpacity onPress={() => router.back()} className='p-2'>
          <Ionicons name='arrow-back' size={24} color='black' />
        </TouchableOpacity>
        <Text className='text-lg font-semibold text-gray-800'>
          Background Eraser
        </Text>
        <TouchableOpacity onPress={handleSave} className='p-2'>
          <Ionicons name='checkmark' size={24} color='#007AFF' />
        </TouchableOpacity>
      </View>

      {/* Undo/Redo */}
      <UndoRedoButtons
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyIndex >= 0}
        canRedo={historyIndex < history.length - 1}
      />

      {/* Canvas */}
      <View className='flex-1 items-center justify-center bg-gray-50'>
        {currentImageUri && (
          <EraserCanvas
            ref={canvasRef}
            sourceUri={currentImageUri}
            backgroundUri={backgroundUri}
            backgroundColor={backgroundColor}
            brushSize={brushSize}
            mode={mode}
            strokes={currentStrokes}
            onStrokesChange={handleStrokesChange}
          />
        )}
      </View>

      {mode === 'crop' && (
        <View className='bg-white px-5 py-3 border-t border-gray-100'>
          <Text className='text-center text-gray-500 mb-3'>
            Drag inside the frame to move it, or drag a corner to resize.
          </Text>
          <View className='flex-row gap-3'>
            <TouchableOpacity
              onPress={() => setMode('erase')}
              className='flex-1 h-12 rounded-2xl bg-gray-100 items-center justify-center'
            >
              <Text className='font-semibold text-gray-700'>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={applyCrop}
              className='flex-1 h-12 rounded-2xl bg-blue-500 items-center justify-center'
            >
              <Text className='font-semibold text-white'>Apply Crop</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Auto crop loading indicator */}
      {isAutoCropping && (
        <View className='absolute inset-0 bg-black/50 items-center justify-center z-50'>
          <ActivityIndicator size='large' color='white' />
          <Text className='text-white mt-4'>Cropping...</Text>
        </View>
      )}

      {/* Toolbar */}
      <EditorToolbar
        mode={mode}
        onModeChange={setMode}
        onShowBrushSettings={() => setShowBrushSettings(true)}
        onAutoCrop={handleAutoCrop}
        onExport={handleSave}
      />

      {/* Bottom Sheets */}
      {showBrushSettings && (
        <BrushSettings
          brushSize={brushSize}
          onBrushSizeChange={setBrushSize}
          onClose={() => setShowBrushSettings(false)}
        />
      )}
    </View>
  )
}
