import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Colors, ClassLabels } from "@/constants/colors";
import { AnimalCard } from "@/components/AnimalCard";
import { MOCK_ANIMALS } from "@/constants/mockAnimals";
import { getCollection } from "@/services/storage";
import { getSpriteForAnimal } from "@/constants/sprites";
import type { AnimalData, CapturedAnimal } from "@/types/animal";

type FilterClass = "all" | string;

export default function ExploreScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterClass>("all");
  const [captured, setCaptured] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      getCollection().then((col: CapturedAnimal[]) => {
        setCaptured(new Set(col.map((c) => c.animal.id)));
      });
    }, [])
  );

  const filtered = MOCK_ANIMALS.filter((a) => {
    const matchSearch =
      !search ||
      a.commonName.toLowerCase().includes(search.toLowerCase()) ||
      a.scientificName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || a.animalClass === filter;
    return matchSearch && matchFilter;
  });

  const classes = ["all", "mammal", "bird", "reptile", "amphibian", "insect", "mollusk"];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>EXPLORAR</Text>
        <Text style={styles.subtitle}>{MOCK_ANIMALS.length} especies</Text>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar animal..."
          placeholderTextColor={Colors.dimmed}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Class filter */}
      <FlatList
        horizontal
        data={classes}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.filterBtn, filter === item && styles.filterBtnActive]}
            onPress={() => setFilter(item)}
          >
            <Text
              style={[
                styles.filterText,
                filter === item && styles.filterTextActive,
              ]}
            >
              {item === "all" ? "Todos" : ClassLabels[item] || item}
            </Text>
          </Pressable>
        )}
      />

      {/* Animal list */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isCaptured = captured.has(item.id);
          return (
            <View>
              {isCaptured && (
                <View style={styles.capturedTag}>
                  <Text style={styles.capturedTagText}>✓ CAPTURADO</Text>
                </View>
              )}
              <AnimalCard
                animal={item}
                compact
                onPress={() =>
                  router.push({
                    pathname: "/animal/[id]",
                    params: { id: item.id, data: JSON.stringify(item) },
                  })
                }
              />
            </View>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No se encontraron animales</Text>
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
  subtitle: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: "600",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.green + "15",
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: {
    flex: 1,
    height: 44,
    color: Colors.text,
    fontSize: 14,
  },
  filterRow: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.green + "15",
  },
  filterBtnActive: {
    backgroundColor: Colors.green + "20",
    borderColor: Colors.green + "50",
  },
  filterText: {
    fontSize: 11,
    color: Colors.muted,
    fontWeight: "600",
  },
  filterTextActive: {
    color: Colors.green,
  },
  list: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  capturedTag: {
    backgroundColor: Colors.green + "15",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 4,
  },
  capturedTagText: {
    fontSize: 9,
    fontWeight: "700",
    color: Colors.green,
    letterSpacing: 0.5,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.muted,
  },
});
