import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Colors } from "@/constants/colors";
import { AnimalCard } from "@/components/AnimalCard";
import { ProgressBar } from "@/components/ProgressBar";
import { getCollection } from "@/services/storage";
import type { CapturedAnimal } from "@/types/animal";

type SortMode = "recent" | "rarity" | "name";

const rarityOrder = { legendary: 0, rare: 1, uncommon: 2, common: 3 };

export default function CollectionScreen() {
  const router = useRouter();
  const [captures, setCaptures] = useState<CapturedAnimal[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("recent");

  useFocusEffect(
    useCallback(() => {
      getCollection().then(setCaptures);
    }, [])
  );

  const sorted = [...captures].sort((a, b) => {
    switch (sortMode) {
      case "rarity":
        return rarityOrder[a.animal.rarity] - rarityOrder[b.animal.rarity];
      case "name":
        return a.animal.commonName.localeCompare(b.animal.commonName);
      default:
        return new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime();
    }
  });

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>POKEDEX</Text>
        <Text style={styles.count}>{captures.length} capturados</Text>
      </View>

      {/* Progress */}
      <View style={styles.progress}>
        <ProgressBar current={captures.length} total={200} label="PROGRESO" />
      </View>

      {/* Sort buttons */}
      <View style={styles.sortRow}>
        {(["recent", "rarity", "name"] as SortMode[]).map((mode) => (
          <Pressable
            key={mode}
            style={[styles.sortBtn, sortMode === mode && styles.sortBtnActive]}
            onPress={() => setSortMode(mode)}
          >
            <Text
              style={[
                styles.sortText,
                sortMode === mode && styles.sortTextActive,
              ]}
            >
              {mode === "recent"
                ? "Recientes"
                : mode === "rarity"
                ? "Rareza"
                : "Nombre"}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AnimalCard
            animal={item.animal}
            compact
            onPress={() =>
              router.push({
                pathname: "/animal/[id]",
                params: { id: item.animal.id, data: JSON.stringify(item.animal) },
              })
            }
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>Tu Pokedex esta vacia</Text>
            <Text style={styles.emptyHint}>Escanea animales para llenarla</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.dark },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: Colors.green,
    letterSpacing: 2,
  },
  count: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: "600",
  },
  progress: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sortRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sortBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.green + "15",
  },
  sortBtnActive: {
    backgroundColor: Colors.green + "20",
    borderColor: Colors.green + "50",
  },
  sortText: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: "600",
  },
  sortTextActive: {
    color: Colors.green,
  },
  list: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyIcon: { fontSize: 50, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: "600", color: Colors.text },
  emptyHint: { fontSize: 12, color: Colors.muted, marginTop: 4 },
});
