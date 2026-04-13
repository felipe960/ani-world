import { View, Text, StyleSheet, Pressable } from "react-native";
import { Colors } from "@/constants/colors";
import { getSpriteForAnimal } from "@/constants/sprites";
import type { CapturedAnimal } from "@/types/animal";

interface CollectionGridProps {
  captures: CapturedAnimal[];
  onAnimalPress: (capture: CapturedAnimal) => void;
}

const rarityDot: Record<string, string> = {
  common: "⚪",
  uncommon: "🟢",
  rare: "🟡",
  legendary: "🟣",
};

export function CollectionGrid({ captures, onAnimalPress }: CollectionGridProps) {
  // Rellenar grid hasta 18 items con slots vacios
  const gridItems = [...captures];
  const emptySlots = Math.max(0, 18 - captures.length);

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {gridItems.map((capture) => (
          <Pressable
            key={capture.id}
            style={styles.item}
            onPress={() => onAnimalPress(capture)}
          >
            <Text style={styles.emoji}>
              {capture.pixelArtEmoji || getSpriteForAnimal(capture.animal.commonName)}
            </Text>
            <Text style={styles.rarity}>
              {rarityDot[capture.animal.rarity]}
            </Text>
          </Pressable>
        ))}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <View key={`empty-${i}`} style={styles.emptyItem}>
            <Text style={styles.question}>?</Text>
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <Text style={styles.legendText}>⚪ COMUN</Text>
        <Text style={styles.legendText}>🟢 POCO COMUN</Text>
        <Text style={styles.legendText}>🟡 RARO</Text>
        <Text style={styles.legendText}>🟣 LEGENDARIO</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  item: {
    width: "15%",
    aspectRatio: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.green + "40",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 28,
  },
  rarity: {
    position: "absolute",
    top: 2,
    right: 4,
    fontSize: 6,
  },
  emptyItem: {
    width: "15%",
    aspectRatio: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.green + "10",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.4,
  },
  question: {
    fontSize: 16,
    color: Colors.dimmed,
    fontWeight: "700",
  },
  legend: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
    justifyContent: "center",
  },
  legendText: {
    fontSize: 9,
    color: Colors.muted,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
});
