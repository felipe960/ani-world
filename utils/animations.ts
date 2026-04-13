import {
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  type SharedValue,
} from "react-native-reanimated";

// Spring configs
export const SPRING_BOUNCY = { damping: 8, stiffness: 120 };
export const SPRING_SMOOTH = { damping: 15, stiffness: 100 };
export const SPRING_SNAPPY = { damping: 12, stiffness: 200 };

// Pulse loop: oscillates a shared value between min and max
export function startPulse(
  sv: SharedValue<number>,
  min: number = 0.6,
  max: number = 1,
  duration: number = 1000
) {
  "worklet";
  sv.value = withRepeat(
    withSequence(
      withTiming(max, { duration, easing: Easing.inOut(Easing.ease) }),
      withTiming(min, { duration, easing: Easing.inOut(Easing.ease) })
    ),
    -1,
    true
  );
}

// Shimmer loop: moves a value from -1 to 1 repeatedly (for translateX)
export function startShimmer(
  sv: SharedValue<number>,
  duration: number = 2000
) {
  "worklet";
  sv.value = withRepeat(
    withSequence(
      withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }),
      withTiming(-1, { duration: 0 })
    ),
    -1
  );
}

// Bounce in: scale from 0 to 1 with overshoot
export function bounceIn(sv: SharedValue<number>, delay: number = 0) {
  "worklet";
  sv.value = 0;
  sv.value = withDelay(delay, withSpring(1, SPRING_BOUNCY));
}

// Float up and fade: for XP numbers
export function floatUpFade(
  translateY: SharedValue<number>,
  opacity: SharedValue<number>,
  delay: number = 0
) {
  "worklet";
  translateY.value = 0;
  opacity.value = 1;
  translateY.value = withDelay(
    delay,
    withTiming(-80, { duration: 1500, easing: Easing.out(Easing.cubic) })
  );
  opacity.value = withDelay(
    delay + 800,
    withTiming(0, { duration: 700 })
  );
}

// Screen shake for legendary catches
export function screenShake(sv: SharedValue<number>) {
  "worklet";
  sv.value = withSequence(
    withTiming(8, { duration: 50 }),
    withTiming(-8, { duration: 50 }),
    withTiming(6, { duration: 50 }),
    withTiming(-6, { duration: 50 }),
    withTiming(4, { duration: 50 }),
    withTiming(-4, { duration: 50 }),
    withTiming(2, { duration: 50 }),
    withTiming(0, { duration: 50 })
  );
}

// Animated counter: for XP display
export function animateCounter(
  sv: SharedValue<number>,
  target: number,
  duration: number = 1200
) {
  "worklet";
  sv.value = 0;
  sv.value = withTiming(target, {
    duration,
    easing: Easing.out(Easing.cubic),
  });
}

// Rarity colors for animations
export const RARITY_GLOW_COLORS = {
  common: "rgba(170, 170, 170, 0.3)",
  uncommon: "rgba(0, 255, 136, 0.4)",
  rare: "rgba(255, 215, 0, 0.5)",
  legendary: "rgba(206, 147, 216, 0.6)",
};

export const RARITY_FLASH_COLORS = {
  common: "#FFFFFF",
  uncommon: "#00FF88",
  rare: "#FFD700",
  legendary: "#CE93D8",
};

export const RARITY_PARTICLE_COUNTS = {
  common: 8,
  uncommon: 16,
  rare: 32,
  legendary: 64,
};
