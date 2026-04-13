import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  SlideInUp,
  SlideOutUp,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import type { Achievement } from "@/types/animal";

interface AchievementPopupProps {
  achievements: Achievement[];
  onDismiss: () => void;
}

export function AchievementPopup({ achievements, onDismiss }: AchievementPopupProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const current = achievements[currentIndex];

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Auto dismiss after 4 seconds
    const timer = setTimeout(() => {
      if (currentIndex < achievements.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else {
        onDismiss();
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [currentIndex]);

  if (!current) return null;

  const handleTap = () => {
    if (currentIndex < achievements.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      onDismiss();
    }
  };

  return (
    <Pressable style={styles.container} onPress={handleTap}>
      <Animated.View
        key={current.id}
        entering={SlideInUp.springify().damping(12)}
        exiting={SlideOutUp.duration(200)}
        style={styles.popup}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{current.icon}</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.header}>LOGRO DESBLOQUEADO!</Text>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.description}>{current.description}</Text>
        </View>
        <Text style={styles.xpBonus}>+15 XP</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 60,
    left: 16,
    right: 16,
    zIndex: 1000,
  },
  popup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Colors.yellow + "60",
    shadowColor: Colors.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.yellow + "15",
    borderWidth: 1,
    borderColor: Colors.yellow + "30",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
  },
  header: {
    fontSize: 8,
    fontWeight: "700",
    color: Colors.yellow,
    letterSpacing: 2,
    marginBottom: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: Colors.text,
  },
  description: {
    fontSize: 11,
    color: Colors.muted,
    marginTop: 2,
  },
  xpBonus: {
    fontSize: 13,
    fontWeight: "800",
    color: Colors.green,
  },
});
