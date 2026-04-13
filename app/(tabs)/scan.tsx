import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Colors } from "@/constants/colors";
import { identifyAnimal } from "@/services/ai";
import { addToCollection, addCaptureStat } from "@/services/storage";
import { getSpriteForAnimal } from "@/constants/sprites";
import type { CapturedAnimal } from "@/types/animal";

export default function ScanScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  // Animated scan frame
  const cornerPulse = useSharedValue(1);
  const scanLineY = useSharedValue(0);
  const glowPulse = useSharedValue(0.3);

  useEffect(() => {
    // Pulsing corners
    cornerPulse.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
    // Glow pulse for scan button
    glowPulse.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  useEffect(() => {
    if (scanning) {
      // Scanning line sweeps
      scanLineY.value = 0;
      scanLineY.value = withRepeat(
        withTiming(250, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    }
  }, [scanning]);

  const cornerStyle = useAnimatedStyle(() => ({
    opacity: cornerPulse.value,
  }));

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanLineY.value }],
    opacity: scanning ? 0.8 : 0,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glowPulse.value,
    opacity: scanning ? 0.5 : 1,
  }));

  const processScan = async (base64: string, photoUri: string = "") => {
    const result = await identifyAnimal(base64);

    if (result.success && result.animal) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const captured: CapturedAnimal = {
        id: "c_" + Date.now(),
        animal: result.animal,
        capturedAt: new Date().toISOString(),
        photoUri,
        pixelArtEmoji: getSpriteForAnimal(result.animal.commonName),
      };

      await addToCollection(captured);
      const { profile, leveledUp, previousLevel } = await addCaptureStat(result.animal.rarity);

      router.push({
        pathname: "/scan-result",
        params: {
          data: JSON.stringify(result.animal),
          confidence: String(result.confidence || 0),
          isNew: "true",
          leveledUp: String(leveledUp),
          previousLevel: String(previousLevel),
          newLevel: String(profile.level),
        },
      });
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "No identificado",
        result.error || "No se pudo identificar un animal. Intenta de nuevo.",
        [{ text: "OK" }]
      );
    }
  };

  const handleScan = async () => {
    if (scanning) return;
    setScanning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let base64 = "";
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePictureAsync({
          base64: true,
          quality: 0.7,
        });
        base64 = photo?.base64 || "";
      }
      await processScan(base64);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Error al escanear");
    } finally {
      setScanning(false);
    }
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      base64: true,
      quality: 0.7,
      mediaTypes: ["images"],
    });

    if (!result.canceled && result.assets[0]) {
      setScanning(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      try {
        await processScan(result.assets[0].base64 || "", result.assets[0].uri);
      } catch (err: any) {
        Alert.alert("Error", err.message || "Error al procesar imagen");
      } finally {
        setScanning(false);
      }
    }
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={Colors.green} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.permIcon}>📷</Text>
          <Text style={styles.permTitle}>Camara necesaria</Text>
          <Text style={styles.permDesc}>
            ANI-WORLD necesita acceso a tu camara para identificar animales
          </Text>
          <Pressable style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Permitir Camara</Text>
          </Pressable>
          <Pressable style={styles.galleryBtn} onPress={handlePickImage}>
            <Text style={styles.galleryBtnText}>O elige de galeria 🖼️</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back">
        <SafeAreaView style={styles.overlay}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <Text style={styles.topTitle}>SCANNER</Text>
            <Text style={styles.topHint}>
              {scanning ? "Identificando animal..." : "Apunta al animal"}
            </Text>
          </View>

          {/* Animated scan frame */}
          <View style={styles.scanFrame}>
            <Animated.View style={[styles.corner, styles.tl, cornerStyle]} />
            <Animated.View style={[styles.corner, styles.tr, cornerStyle]} />
            <Animated.View style={[styles.corner, styles.bl, cornerStyle]} />
            <Animated.View style={[styles.corner, styles.br, cornerStyle]} />

            {/* Scanning line */}
            <Animated.View style={[styles.scanLine, scanLineStyle]} />

            {scanning && (
              <View style={styles.scanningOverlay}>
                <ActivityIndicator size="large" color={Colors.green} />
                <Text style={styles.scanningText}>ANALIZANDO...</Text>
              </View>
            )}
          </View>

          {/* Bottom controls */}
          <View style={styles.bottomBar}>
            <Pressable style={styles.sideBtn} onPress={handlePickImage}>
              <Text style={styles.sideBtnIcon}>🖼️</Text>
              <Text style={styles.sideBtnText}>Galeria</Text>
            </Pressable>

            <Animated.View style={[styles.scanBtnGlow, glowStyle]}>
              <Pressable
                style={[styles.scanBtn, scanning && styles.scanBtnDisabled]}
                onPress={handleScan}
                disabled={scanning}
              >
                <View style={styles.scanBtnInner}>
                  <Text style={styles.scanBtnIcon}>
                    {scanning ? "⏳" : "📷"}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>

            <View style={styles.sideBtn}>
              <Text style={styles.sideBtnIcon}>💡</Text>
              <Text style={styles.sideBtnText}>Tips</Text>
            </View>
          </View>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.dark },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark,
    padding: 40,
  },
  cameraContainer: { flex: 1 },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: "space-between" },
  topBar: {
    alignItems: "center",
    paddingTop: 10,
    backgroundColor: "rgba(8,15,10,0.7)",
    paddingBottom: 16,
  },
  topTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: Colors.green,
    letterSpacing: 3,
  },
  topHint: { fontSize: 12, color: Colors.muted, marginTop: 4 },
  scanFrame: {
    width: 260,
    height: 260,
    alignSelf: "center",
    position: "relative",
    overflow: "hidden",
  },
  corner: {
    position: "absolute",
    width: 36,
    height: 36,
    borderColor: Colors.green,
  },
  tl: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 4 },
  tr: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 4 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 4 },
  br: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 4 },
  scanLine: {
    position: "absolute",
    left: 10,
    right: 10,
    height: 2,
    backgroundColor: Colors.green,
    shadowColor: Colors.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  scanningOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,255,136,0.05)",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  scanningText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.green,
    letterSpacing: 2,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 20,
    paddingBottom: 30,
    backgroundColor: "rgba(8,15,10,0.85)",
  },
  scanBtnGlow: {
    borderRadius: 44,
    shadowColor: Colors.green,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
    elevation: 10,
  },
  scanBtn: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.green,
    alignItems: "center",
    justifyContent: "center",
  },
  scanBtnDisabled: {
    backgroundColor: Colors.teal,
    opacity: 0.6,
  },
  scanBtnInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: Colors.dark,
    alignItems: "center",
    justifyContent: "center",
  },
  scanBtnIcon: { fontSize: 30 },
  sideBtn: {
    alignItems: "center",
    gap: 4,
    width: 60,
  },
  sideBtnIcon: { fontSize: 24 },
  sideBtnText: {
    fontSize: 10,
    color: Colors.muted,
    fontWeight: "600",
  },
  // Permission screen
  permIcon: { fontSize: 60, marginBottom: 16 },
  permTitle: { fontSize: 22, fontWeight: "800", color: Colors.text, marginBottom: 8 },
  permDesc: {
    fontSize: 14,
    color: Colors.muted,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  permBtn: {
    backgroundColor: Colors.green,
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 12,
  },
  permBtnText: { fontSize: 15, fontWeight: "800", color: Colors.dark },
  galleryBtn: { marginTop: 16, padding: 10 },
  galleryBtnText: { fontSize: 14, color: Colors.green, fontWeight: "600" },
});
