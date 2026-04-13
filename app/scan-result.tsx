import { useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Colors, ConservationLabels } from "@/constants/colors";
import { AnimalCard } from "@/components/AnimalCard";
import { CatchCelebration } from "@/components/CatchCelebration";
import { LevelUpOverlay } from "@/components/LevelUpOverlay";
import { AchievementPopup } from "@/components/AchievementPopup";
import { checkAchievements, getAchievementDef } from "@/services/achievements";
import { getCollection, getProfile, unlockAchievement } from "@/services/storage";
import type { AnimalData, Achievement } from "@/types/animal";

type Phase = "celebration" | "levelup" | "achievements" | "detail";

export default function ScanResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    data: string;
    confidence: string;
    isNew: string;
    leveledUp: string;
    previousLevel: string;
    newLevel: string;
  }>();

  const animal: AnimalData | null = params.data ? JSON.parse(params.data) : null;
  const confidence = parseFloat(params.confidence || "0");
  const leveledUp = params.leveledUp === "true";
  const previousLevel = parseInt(params.previousLevel || "1");
  const newLevel = parseInt(params.newLevel || "1");

  const [phase, setPhase] = useState<Phase>("celebration");
  const [unlockedAchievements, setUnlockedAchievements] = useState<Achievement[]>([]);

  const xpMap: Record<string, number> = {
    common: 10,
    uncommon: 25,
    rare: 50,
    legendary: 100,
  };
  const xpEarned = animal ? (xpMap[animal.rarity] || 10) : 0;

  const handleCelebrationComplete = useCallback(async () => {
    if (leveledUp) {
      setPhase("levelup");
      return;
    }
    // Check achievements
    await checkAndShowAchievements();
  }, [leveledUp]);

  const handleLevelUpComplete = useCallback(async () => {
    await checkAndShowAchievements();
  }, []);

  const checkAndShowAchievements = async () => {
    if (!animal) {
      setPhase("detail");
      return;
    }
    try {
      const [profile, collection] = await Promise.all([getProfile(), getCollection()]);
      const newlyUnlocked = checkAchievements(profile, collection, animal);

      if (newlyUnlocked.length > 0) {
        const achievements = newlyUnlocked.map((id) => getAchievementDef(id));
        setUnlockedAchievements(achievements);
        // Save achievements
        for (const id of newlyUnlocked) {
          await unlockAchievement(id);
        }
        setPhase("achievements");
      } else {
        setPhase("detail");
      }
    } catch {
      setPhase("detail");
    }
  };

  if (!animal) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Error: sin datos</Text>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Phase: Celebration overlay
  if (phase === "celebration") {
    return (
      <CatchCelebration
        animal={animal}
        xpEarned={xpEarned}
        onComplete={handleCelebrationComplete}
      />
    );
  }

  // Phase: Level up
  if (phase === "levelup") {
    return (
      <LevelUpOverlay
        previousLevel={previousLevel}
        newLevel={newLevel}
        onComplete={handleLevelUpComplete}
      />
    );
  }

  // Phase: Achievement popups over detail
  // Phase: Detail view
  return (
    <SafeAreaView style={styles.safe}>
      {phase === "achievements" && unlockedAchievements.length > 0 && (
        <AchievementPopup
          achievements={unlockedAchievements}
          onDismiss={() => setPhase("detail")}
        />
      )}

      <ScrollView contentContainerStyle={styles.content}>
        {/* Success header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.successHeader}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successTitle}>ANIMAL CAPTURADO!</Text>
          <Text style={styles.confidenceText}>
            Confianza: {Math.round(confidence * 100)}%
          </Text>
        </Animated.View>

        {/* XP earned */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.xpBanner}>
          <Text style={styles.xpText}>+{xpEarned} XP</Text>
        </Animated.View>

        {/* Full card */}
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <AnimalCard animal={animal} index={1} />
        </Animated.View>

        {/* Fun fact */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.factCard}>
          <Text style={styles.factLabel}>DATO CURIOSO</Text>
          <Text style={styles.factText}>{animal.funFact}</Text>
        </Animated.View>

        {/* Human impact */}
        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.impactCard}>
          <Text style={styles.impactLabel}>IMPACTO HUMANO</Text>
          <Text style={styles.impactText}>{animal.humanImpact}</Text>
        </Animated.View>

        {/* Actions */}
        <Animated.View entering={FadeInDown.delay(500)} style={styles.actions}>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => router.replace("/(tabs)/collection")}
          >
            <Text style={styles.primaryBtnText}>Ver mi Pokedex</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => router.replace("/(tabs)/scan")}
          >
            <Text style={styles.secondaryBtnText}>Escanear otro</Text>
          </Pressable>
        </Animated.View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.dark },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 20 },
  errorText: { color: Colors.red, fontSize: 16 },
  backBtn: {
    marginTop: 16,
    backgroundColor: Colors.card,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: { color: Colors.green, fontWeight: "700" },
  successHeader: { alignItems: "center", marginBottom: 16 },
  successIcon: { fontSize: 48, marginBottom: 8 },
  successTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: Colors.green,
    letterSpacing: 2,
  },
  confidenceText: { fontSize: 12, color: Colors.muted, marginTop: 4 },
  xpBanner: {
    backgroundColor: Colors.green + "15",
    borderWidth: 1,
    borderColor: Colors.green + "40",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginBottom: 20,
  },
  xpText: {
    fontSize: 20,
    fontWeight: "900",
    color: Colors.green,
    letterSpacing: 2,
  },
  factCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: Colors.blue + "20",
    borderLeftWidth: 4,
    borderLeftColor: Colors.blue,
  },
  factLabel: {
    fontSize: 10,
    color: Colors.blue,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },
  factText: { fontSize: 13, color: Colors.text, lineHeight: 20 },
  impactCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.orange + "20",
    borderLeftWidth: 4,
    borderLeftColor: Colors.orange,
  },
  impactLabel: {
    fontSize: 10,
    color: Colors.orange,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },
  impactText: { fontSize: 13, color: Colors.text, lineHeight: 20 },
  actions: { marginTop: 24, gap: 10 },
  primaryBtn: {
    backgroundColor: Colors.green,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryBtnText: { fontSize: 15, fontWeight: "800", color: Colors.dark },
  secondaryBtn: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.green + "30",
  },
  secondaryBtnText: { fontSize: 14, fontWeight: "700", color: Colors.green },
});
