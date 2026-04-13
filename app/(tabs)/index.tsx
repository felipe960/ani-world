import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Colors } from "@/constants/colors";
import { ProgressBar } from "@/components/ProgressBar";
import { CollectionGrid } from "@/components/CollectionGrid";
import { getCollection, getProfile } from "@/services/storage";
import type { CapturedAnimal, UserProfile } from "@/types/animal";

export default function HomeScreen() {
  const router = useRouter();
  const [captures, setCaptures] = useState<CapturedAnimal[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [col, prof] = await Promise.all([getCollection(), getProfile()]);
    setCaptures(col);
    setProfile(prof);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.green}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>ANI-WORLD</Text>
            <Text style={styles.subtitle}>Catch · Learn · Protect</Text>
          </View>
          <Pressable
            style={styles.settingsBtn}
            onPress={() => router.push("/settings")}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </Pressable>
        </View>

        {/* Stats Row */}
        {profile && (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{profile.level}</Text>
              <Text style={styles.statLabel}>NIVEL</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{profile.totalCaptures}</Text>
              <Text style={styles.statLabel}>CAPTURAS</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{profile.xp}</Text>
              <Text style={styles.statLabel}>XP</Text>
            </View>
            <View style={[styles.statBox, { borderRightWidth: 0 }]}>
              <Text style={styles.statNum}>{20 - profile.scansThisMonth}</Text>
              <Text style={styles.statLabel}>SCANS LEFT</Text>
            </View>
          </View>
        )}

        {/* Progress */}
        <View style={styles.section}>
          <ProgressBar
            current={captures.length}
            total={200}
            label="PROGRESO REGIONAL"
          />
        </View>

        {/* Quick Scan CTA */}
        <Pressable
          style={styles.scanCta}
          onPress={() => router.push("/(tabs)/scan")}
        >
          <Text style={styles.scanCtaIcon}>📷</Text>
          <View style={styles.scanCtaText}>
            <Text style={styles.scanCtaTitle}>Escanear Animal</Text>
            <Text style={styles.scanCtaDesc}>
              Apunta tu camara y descubre que animal es
            </Text>
          </View>
          <Text style={styles.scanCtaArrow}>▶</Text>
        </Pressable>

        {/* Recent captures */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>CAPTURAS RECIENTES</Text>
            <Pressable onPress={() => router.push("/(tabs)/collection")}>
              <Text style={styles.seeAll}>Ver todo ▶</Text>
            </Pressable>
          </View>
          {captures.length > 0 ? (
            <CollectionGrid
              captures={captures.slice(0, 12)}
              onAnimalPress={(c) =>
                router.push({
                  pathname: "/animal/[id]",
                  params: { id: c.animal.id, data: JSON.stringify(c.animal) },
                })
              }
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🐾</Text>
              <Text style={styles.emptyText}>
                Aun no has capturado ningun animal
              </Text>
              <Text style={styles.emptyHint}>
                Ve al scanner y empieza tu coleccion
              </Text>
            </View>
          )}
        </View>

        {/* Rarity counters */}
        {profile && (
          <View style={styles.rarityRow}>
            <View style={styles.rarityBox}>
              <Text style={[styles.rarityNum, { color: Colors.rarityCommon }]}>
                {profile.commonCount}
              </Text>
              <Text style={styles.rarityLabel}>Comunes</Text>
            </View>
            <View style={styles.rarityBox}>
              <Text
                style={[styles.rarityNum, { color: Colors.rarityUncommon }]}
              >
                {profile.uncommonCount}
              </Text>
              <Text style={styles.rarityLabel}>Poco comunes</Text>
            </View>
            <View style={styles.rarityBox}>
              <Text style={[styles.rarityNum, { color: Colors.rarityRare }]}>
                {profile.rareCount}
              </Text>
              <Text style={styles.rarityLabel}>Raros</Text>
            </View>
            <View style={styles.rarityBox}>
              <Text
                style={[styles.rarityNum, { color: Colors.rarityLegendary }]}
              >
                {profile.legendaryCount}
              </Text>
              <Text style={styles.rarityLabel}>Legendarios</Text>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.dark },
  scroll: { flex: 1 },
  content: { padding: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "900",
    color: Colors.green,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.muted,
    letterSpacing: 2,
    marginTop: 2,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsIcon: { fontSize: 18 },
  statsRow: {
    flexDirection: "row",
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.green + "15",
    marginBottom: 20,
    overflow: "hidden",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRightWidth: 1,
    borderRightColor: Colors.green + "10",
  },
  statNum: {
    fontSize: 20,
    fontWeight: "900",
    color: Colors.green,
  },
  statLabel: {
    fontSize: 8,
    color: Colors.muted,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  section: { marginBottom: 24 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: "700",
    letterSpacing: 1,
  },
  seeAll: {
    fontSize: 11,
    color: Colors.green,
    fontWeight: "600",
  },
  scanCta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.green + "30",
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    gap: 14,
  },
  scanCtaIcon: { fontSize: 36 },
  scanCtaText: { flex: 1 },
  scanCtaTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  scanCtaDesc: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 2,
  },
  scanCtaArrow: {
    fontSize: 16,
    color: Colors.green,
  },
  rarityRow: {
    flexDirection: "row",
    gap: 10,
  },
  rarityBox: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.green + "08",
  },
  rarityNum: {
    fontSize: 22,
    fontWeight: "900",
  },
  rarityLabel: {
    fontSize: 9,
    color: Colors.muted,
    fontWeight: "600",
    marginTop: 4,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 30,
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.green + "10",
  },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  emptyHint: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 4,
  },
});
