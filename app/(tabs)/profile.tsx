import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Colors } from "@/constants/colors";
import { ProgressBar } from "@/components/ProgressBar";
import { getProfile, getCollection, resetAllData } from "@/services/storage";
import type { UserProfile, CapturedAnimal } from "@/types/animal";

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [captures, setCaptures] = useState<CapturedAnimal[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([getProfile(), getCollection()]).then(([p, c]) => {
        setProfile(p);
        setCaptures(c);
      });
    }, [])
  );

  const handleReset = () => {
    Alert.alert(
      "Resetear datos",
      "Esto borrara toda tu coleccion y progreso. Esta accion no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Resetear",
          style: "destructive",
          onPress: async () => {
            await resetAllData();
            const [p, c] = await Promise.all([getProfile(), getCollection()]);
            setProfile(p);
            setCaptures(c);
          },
        },
      ]
    );
  };

  if (!profile) return null;

  const xpForNextLevel = profile.level * 100;
  const currentLevelXp = profile.xp - (profile.level - 1) * 100;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Avatar area */}
        <View style={styles.avatarArea}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>🧭</Text>
          </View>
          <Text style={styles.username}>Explorador</Text>
          <Text style={styles.joined}>
            Miembro desde {new Date(profile.joinedAt).toLocaleDateString("es")}
          </Text>
        </View>

        {/* Level */}
        <View style={styles.levelCard}>
          <View style={styles.levelRow}>
            <Text style={styles.levelLabel}>NIVEL</Text>
            <Text style={styles.levelNum}>{profile.level}</Text>
          </View>
          <ProgressBar
            current={currentLevelXp}
            total={100}
            color={Colors.teal}
          />
          <Text style={styles.xpText}>
            {currentLevelXp}/100 XP para nivel {profile.level + 1}
          </Text>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📷</Text>
            <Text style={styles.statNum}>{profile.totalCaptures}</Text>
            <Text style={styles.statLabel}>Total capturas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>⭐</Text>
            <Text style={styles.statNum}>{profile.xp}</Text>
            <Text style={styles.statLabel}>XP total</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📅</Text>
            <Text style={styles.statNum}>{profile.scansToday}</Text>
            <Text style={styles.statLabel}>Scans hoy</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📊</Text>
            <Text style={styles.statNum}>{profile.scansThisMonth}</Text>
            <Text style={styles.statLabel}>Scans mes</Text>
          </View>
        </View>

        {/* Rarity breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DESGLOSE POR RAREZA</Text>
          <View style={styles.rarityBreakdown}>
            {[
              { label: "Comunes", count: profile.commonCount, color: Colors.rarityCommon },
              { label: "Poco comunes", count: profile.uncommonCount, color: Colors.rarityUncommon },
              { label: "Raros", count: profile.rareCount, color: Colors.rarityRare },
              { label: "Legendarios", count: profile.legendaryCount, color: Colors.rarityLegendary },
            ].map((r) => (
              <View key={r.label} style={styles.rarityRow}>
                <View style={[styles.rarityDot, { backgroundColor: r.color }]} />
                <Text style={styles.rarityLabel}>{r.label}</Text>
                <Text style={[styles.rarityCount, { color: r.color }]}>
                  {r.count}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Pressable
            style={styles.actionBtn}
            onPress={() => router.push("/settings")}
          >
            <Text style={styles.actionIcon}>⚙️</Text>
            <Text style={styles.actionText}>Configuracion</Text>
            <Text style={styles.actionArrow}>▶</Text>
          </Pressable>
          <Pressable
            style={[styles.actionBtn, { borderColor: Colors.red + "30" }]}
            onPress={handleReset}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
            <Text style={[styles.actionText, { color: Colors.red }]}>
              Resetear datos
            </Text>
            <Text style={[styles.actionArrow, { color: Colors.red }]}>▶</Text>
          </Pressable>
        </View>

        {/* App version */}
        <Text style={styles.version}>ANI-WORLD v1.0.0</Text>
        <Text style={styles.tagline}>Catch · Learn · Protect</Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.dark },
  content: { padding: 20 },
  avatarArea: {
    alignItems: "center",
    marginBottom: 24,
    paddingTop: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.green,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarEmoji: { fontSize: 36 },
  username: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
  },
  joined: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 4,
  },
  levelCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.green + "20",
    marginBottom: 20,
  },
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  levelLabel: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: "700",
    letterSpacing: 1,
  },
  levelNum: {
    fontSize: 28,
    fontWeight: "900",
    color: Colors.green,
  },
  xpText: {
    fontSize: 11,
    color: Colors.muted,
    textAlign: "center",
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    width: "48%",
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.green + "08",
  },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statNum: {
    fontSize: 24,
    fontWeight: "900",
    color: Colors.text,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.muted,
    fontWeight: "600",
    marginTop: 4,
  },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 12,
  },
  rarityBreakdown: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.green + "08",
  },
  rarityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rarityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  rarityLabel: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
  },
  rarityCount: {
    fontSize: 16,
    fontWeight: "800",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.green + "10",
    marginBottom: 10,
  },
  actionIcon: { fontSize: 18 },
  actionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  actionArrow: {
    fontSize: 12,
    color: Colors.muted,
  },
  version: {
    textAlign: "center",
    fontSize: 11,
    color: Colors.dimmed,
    marginTop: 10,
  },
  tagline: {
    textAlign: "center",
    fontSize: 10,
    color: Colors.dimmed,
    marginTop: 4,
    letterSpacing: 2,
  },
});
