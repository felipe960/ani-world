import React, { useEffect, useMemo } from "react";
import { Dimensions, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

interface ConfettiProps {
  count: number;
  colors: string[];
  duration?: number;
  active: boolean;
}

interface ParticleData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  size: number;
  color: string;
}

function Particle({ data, progress }: { data: ParticleData; progress: Animated.SharedValue<number> }) {
  const animStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const gravity = 600;
    const t = p * 2.5; // time in seconds

    return {
      transform: [
        { translateX: data.x + data.vx * t },
        { translateY: data.y + data.vy * t + 0.5 * gravity * t * t },
        { rotate: `${data.rotation * p * 720}deg` },
      ],
      opacity: p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3,
    };
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: data.size,
          height: data.size,
          backgroundColor: data.color,
          borderRadius: data.size > 6 ? 2 : data.size,
        },
        animStyle,
      ]}
    />
  );
}

export function ConfettiParticles({ count, colors, duration = 2500, active }: ConfettiProps) {
  const progress = useSharedValue(0);

  const particles = useMemo(() => {
    const items: ParticleData[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 150 + Math.random() * 350;
      items.push({
        x: SCREEN_W / 2,
        y: SCREEN_H * 0.35,
        vx: Math.cos(angle) * speed * (0.5 + Math.random()),
        vy: -Math.abs(Math.sin(angle) * speed) - 100,
        rotation: Math.random() > 0.5 ? 1 : -1,
        size: 4 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    return items;
  }, [count, colors]);

  useEffect(() => {
    if (active) {
      progress.value = 0;
      progress.value = withTiming(1, {
        duration,
        easing: Easing.linear,
      });
    }
  }, [active]);

  if (!active) return null;

  return (
    <Animated.View style={styles.container} pointerEvents="none">
      {particles.map((p, i) => (
        <Particle key={i} data={p} progress={progress} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  particle: {
    position: "absolute",
  },
});
