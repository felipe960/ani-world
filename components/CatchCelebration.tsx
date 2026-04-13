import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Colors, RarityLabels } from "@/constants/colors";
import { getSpriteForAnimal } from "@/constants/sprites";
import { ConfettiParticles } from "./ConfettiParticles";
import {
  SPRING_BOUNCY,
  RARITY_FLASH_COLORS,
  RARITY_PARTICLE_COUNTS,
  screenShake,
} from "@/utils/animations";
import type { AnimalData, Rarity } from "@/types/animal";

const { width: SW, height: SH } = Dimensions.get("window");

interface CatchCelebrationProps {
  animal: AnimalData;
  xpEarned: number;
  onComplete: () => void;
}

const RARITY_CONFETTI_COLORS: Record<Rarity, string[]> = {
  common: ["#AAAAAA", "#CCCCCC", "#FFFFFF", "#00FF88"],
  uncommon: ["#00FF88", "#00C96A", "#00D4AA", "#FFFFFF"],
  rare: ["#FFD700", "#FFA500", "#FFE44D", "#FFFFFF", "#00FF88"],
  legendary: ["#CE93D8", "#AB47BC", "#E1BEE7", "#FFD700", "#FFFFFF", "#00FF88"],
};

export function CatchCelebration({ animal, xpEarned, onComplete }: CatchCelebrationProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [canTap, setCanTap] = useState(false);

  // Animation values
  const overlayOpacity = useSharedValue(0);
  const flashScale = useSharedValue(0);
  const flashOpacity = useSharedValue(0);
  const emojiScale = useSharedValue(0);
  const nameOpacity = useSharedValue(0);
  const nameTranslateY = useSharedValue(30);
  const badgeOpacity = useSharedValue(0);
  const badgeScale = useSharedValue(0.5);
  const xpOpacity = useSharedValue(0);
  const xpTranslateY = useSharedValue(0);
  const tapOpacity = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const haloScale = useSharedValue(0);
  const haloOpacity = useSharedValue(0);

  const isLegendary = animal.rarity === "legendary";
  const isRare = animal.rarity === "rare";
  const flashColor = RARITY_FLASH_COLORS[animal.rarity];
  const emoji = getSpriteForAnimal(animal.commonName);

  useEffect(() => {
    // Sequence of animations
    // 1. Overlay fade in
    overlayOpacity.value = withTiming(0.95, { duration: 300 });

    // 2. Flash burst
    flashScale.value = withDelay(200, withTiming(3, { duration: 400, easing: Easing.out(Easing.cubic) }));
    flashOpacity.value = withDelay(200,
      withSequence(
        withTiming(0.8, { duration: 150 }),
        withTiming(0, { duration: 400 })
      )
    );

    // 3. Emoji entrance
    emojiScale.value = withDelay(500, withSpring(1, SPRING_BOUNCY));

    // 4. Legendary halo
    if (isLegendary) {
      haloScale.value = withDelay(600, withSpring(1.2, { damping: 6, stiffness: 80 }));
      haloOpacity.value = withDelay(600,
        withTiming(0.6, { duration: 300 })
      );
    }

    // 5. Name fade in
    nameOpacity.value = withDelay(700, withTiming(1, { duration: 300 }));
    nameTranslateY.value = withDelay(700, withSpring(0, { damping: 15 }));

    // 6. Badge slide in
    badgeOpacity.value = withDelay(800, withTiming(1, { duration: 200 }));
    badgeScale.value = withDelay(800, withSpring(1, { damping: 10, stiffness: 150 }));

    // 7. XP float up
    xpOpacity.value = withDelay(1000, withTiming(1, { duration: 200 }));
    xpTranslateY.value = withDelay(1000,
      withTiming(-80, { duration: 1500, easing: Easing.out(Easing.cubic) })
    );
    xpOpacity.value = withDelay(1800, withTiming(0, { duration: 500 }));

    // 8. Screen shake for legendary
    if (isLegendary) {
      setTimeout(() => {
        screenShake(shakeX);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 100);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 200);
      }, 500);
    } else if (isRare) {
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 500);
    }

    // 9. Confetti
    setTimeout(() => setShowConfetti(true), 1200);

    // 10. Tap to continue
    tapOpacity.value = withDelay(2500, withTiming(1, { duration: 400 }));
    setTimeout(() => setCanTap(true), 2500);

    // Haptics
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  // Animated styles
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const flashStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flashScale.value }],
    opacity: flashOpacity.value,
  }));

  const containerShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [{ scale: emojiScale.value }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
    opacity: haloOpacity.value,
  }));

  const nameStyle = useAnimatedStyle(() => ({
    opacity: nameOpacity.value,
    transform: [{ translateY: nameTranslateY.value }],
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.value,
    transform: [{ scale: badgeScale.value }],
  }));

  const xpStyle = useAnimatedStyle(() => ({
    opacity: xpOpacity.value,
    transform: [{ translateY: xpTranslateY.value }],
  }));

  const tapStyle = useAnimatedStyle(() => ({
    opacity: tapOpacity.value,
  }));

  const rarityBorderColor =
    animal.rarity === "legendary" ? Colors.purple :
    animal.rarity === "rare" ? Colors.yellow :
    animal.rarity === "uncommon" ? Colors.green : Colors.rarityCommon;

  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPress={() => canTap && onComplete()}
    >
      {/* Dark overlay */}
      <Animated.View style={[styles.overlay, overlayStyle]} />

      {/* Content */}
      <Animated.View style={[styles.content, containerShakeStyle]}>
        {/* Light flash */}
        <Animated.View
          style={[
            styles.flash,
            { backgroundColor: flashColor },
            flashStyle,
          ]}
        />

        {/* Legendary halo */}
        {isLegendary && (
          <Animated.View
            style={[
              styles.halo,
              haloStyle,
            ]}
          />
        )}

        {/* Animal emoji */}
        <Animated.View style={[styles.emojiContainer, emojiStyle]}>
          <Text style={styles.emoji}>{emoji}</Text>
        </Animated.View>

        {/* XP floating up */}
        <Animated.View style={[styles.xpContainer, xpStyle]}>
          <Text style={styles.xpText}>+{xpEarned} XP</Text>
        </Animated.View>

        {/* Name */}
        <Animated.View style={nameStyle}>
          <Text style={styles.capturedText}>CAPTURADO!</Text>
          <Text style={styles.animalName}>{animal.commonName.toUpperCase()}</Text>
          <Text style={styles.scientificName}>{animal.scientificName}</Text>
        </Animated.View>

        {/* Rarity badge */}
        <Animated.View
          style={[
            styles.rarityBadge,
            { borderColor: rarityBorderColor, backgroundColor: rarityBorderColor + "20" },
            badgeStyle,
          ]}
        >
          <Text style={[styles.rarityText, { color: rarityBorderColor }]}>
            {animal.rarity === "legendary" ? "★ " : ""}
            {RarityLabels[animal.rarity]}
          </Text>
        </Animated.View>

        {/* Tap to continue */}
        <Animated.View style={[styles.tapContainer, tapStyle]}>
          <Text style={styles.tapText}>Toca para continuar</Text>
        </Animated.View>
      </Animated.View>

      {/* Confetti */}
      <ConfettiParticles
        count={RARITY_PARTICLE_COUNTS[animal.rarity]}
        colors={RARITY_CONFETTI_COLORS[animal.rarity]}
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
  flash: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  halo: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 3,
    borderColor: Colors.purple,
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
  },
  emojiContainer: {
    marginBottom: 20,
  },
  emoji: {
    fontSize: 100,
  },
  xpContainer: {
    position: "absolute",
    top: "35%",
  },
  xpText: {
    fontSize: 28,
    fontWeight: "900",
    color: Colors.green,
    letterSpacing: 2,
    textShadowColor: Colors.green,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  capturedText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.green,
    letterSpacing: 4,
    textAlign: "center",
    marginBottom: 4,
  },
  animalName: {
    fontSize: 28,
    fontWeight: "900",
    color: Colors.text,
    textAlign: "center",
    letterSpacing: 2,
  },
  scientificName: {
    fontSize: 14,
    color: Colors.muted,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 4,
  },
  rarityBadge: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  rarityText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
  },
  tapContainer: {
    position: "absolute",
    bottom: 100,
  },
  tapText: {
    fontSize: 13,
    color: Colors.muted,
    fontWeight: "600",
    letterSpacing: 1,
  },
});
