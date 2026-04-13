import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  withSequence,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { ConfettiParticles } from "./ConfettiParticles";

interface LevelUpProps {
  previousLevel: number;
  newLevel: number;
  onComplete: () => void;
}

export function LevelUpOverlay({ previousLevel, newLevel, onComplete }: LevelUpProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [canTap, setCanTap] = useState(false);

  const overlayOpacity = useSharedValue(0);
  const titleScale = useSharedValue(0);
  const levelScale = useSharedValue(0);
  const arrowOpacity = useSharedValue(0);
  const tapOpacity = useSharedValue(0);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    overlayOpacity.value = withTiming(0.95, { duration: 200 });
    titleScale.value = withDelay(200, withSpring(1, { damping: 6, stiffness: 100 }));
    levelScale.value = withDelay(500, withSpring(1, { damping: 8, stiffness: 120 }));
    arrowOpacity.value = withDelay(400, withTiming(1, { duration: 200 }));
    tapOpacity.value = withDelay(1500, withTiming(1, { duration: 300 }));

    setTimeout(() => setShowConfetti(true), 300);
    setTimeout(() => setCanTap(true), 1500);
  }, []);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlayOpacity.value }));
  const titleStyle = useAnimatedStyle(() => ({ transform: [{ scale: titleScale.value }] }));
  const levelStyle = useAnimatedStyle(() => ({ transform: [{ scale: levelScale.value }] }));
  const arrowStyle = useAnimatedStyle(() => ({ opacity: arrowOpacity.value }));
  const tapStyle = useAnimatedStyle(() => ({ opacity: tapOpacity.value }));

  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPress={() => canTap && onComplete()}
    >
      <Animated.View style={[styles.overlay, overlayStyle]} />

      <View style={styles.content}>
        <Animated.View style={titleStyle}>
          <Text style={styles.title}>LEVEL UP!</Text>
        </Animated.View>

        <Animated.View style={[styles.levelRow, levelStyle]}>
          <Text style={styles.oldLevel}>{previousLevel}</Text>
          <Animated.View style={arrowStyle}>
            <Text style={styles.arrow}>→</Text>
          </Animated.View>
          <Text style={styles.newLevel}>{newLevel}</Text>
        </Animated.View>

        <Animated.View style={tapStyle}>
          <Text style={styles.tapText}>Toca para continuar</Text>
        </Animated.View>
      </View>

      <ConfettiParticles
        count={40}
        colors={[Colors.yellow, Colors.green, Colors.teal, "#FFFFFF"]}
        active={showConfetti}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.dark,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    color: Colors.yellow,
    letterSpacing: 4,
    textShadowColor: Colors.yellow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    marginBottom: 30,
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
  },
  oldLevel: {
    fontSize: 48,
    fontWeight: "900",
    color: Colors.muted,
  },
  arrow: {
    fontSize: 36,
    color: Colors.green,
    fontWeight: "900",
  },
  newLevel: {
    fontSize: 64,
    fontWeight: "900",
    color: Colors.green,
    textShadowColor: Colors.green,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  tapText: {
    fontSize: 13,
    color: Colors.muted,
    fontWeight: "600",
    letterSpacing: 1,
    marginTop: 60,
  },
});
