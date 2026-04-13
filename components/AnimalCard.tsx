import { View, Text, StyleSheet, Pressable } from "react-native";
import { Colors, ClassLabels, ConservationLabels, DangerLabels } from "@/constants/colors";
import { RarityBadge, ClassBadge, DangerBadge } from "./RarityBadge";
import { StatRow } from "./StatRow";
import { getSpriteForAnimal } from "@/constants/sprites";
import type { AnimalData } from "@/types/animal";

interface AnimalCardProps {
  animal: AnimalData;
  index?: number;
  compact?: boolean;
  onPress?: () => void;
}

export function AnimalCard({ animal, index, compact, onPress }: AnimalCardProps) {
  const emoji = getSpriteForAnimal(animal.commonName);
  const isNew = index !== undefined && index < 3;

  const statusColorMap: Record<string, string> = {
    LC: Colors.statusLC,
    NT: Colors.statusNT,
    VU: Colors.statusVU,
    EN: Colors.statusEN,
    CR: Colors.statusCR,
    EW: Colors.statusEW,
    EX: Colors.statusEX,
  };
  const statusColor = statusColorMap[animal.conservationStatus] || Colors.muted;

  if (compact) {
    return (
      <Pressable style={styles.compactCard} onPress={onPress}>
        <View style={styles.compactLeft}>
          <Text style={styles.compactEmoji}>{emoji}</Text>
        </View>
        <View style={styles.compactRight}>
          <Text style={styles.compactName}>{animal.commonName}</Text>
          <Text style={styles.compactSci}>{animal.scientificName}</Text>
          <View style={styles.badgeRow}>
            <RarityBadge rarity={animal.rarity} />
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerId}>
          #{String(index ?? 0).padStart(4, "0")}
        </Text>
        <Text style={[styles.headerStatus, { color: isNew ? Colors.green : Colors.muted }]}>
          {isNew ? "★ NUEVO" : animal.dangerLevel === "deadly" ? "⚠ PELIGRO" : ""}
        </Text>
      </View>

      {/* Image Area */}
      <View style={styles.imageArea}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={styles.pixelLabel}>PIXEL ART GENERADO POR IA</Text>
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.name}>{animal.commonName.toUpperCase()}</Text>
        <Text style={styles.sci}>{animal.scientificName}</Text>

        <View style={styles.badgeRow}>
          <ClassBadge label={ClassLabels[animal.animalClass]} color={Colors.yellow} />
          <RarityBadge rarity={animal.rarity} />
          {animal.dangerLevel !== "safe" && (
            <DangerBadge level={animal.dangerLevel} label={DangerLabels[animal.dangerLevel]} />
          )}
        </View>

        <View style={styles.stats}>
          <StatRow label="Tamano" value={animal.size} />
          <StatRow label="Peso" value={animal.weight} />
          <StatRow label="Dieta" value={animal.diet.split("—")[0].trim()} />
          <StatRow label="Habitat" value={animal.habitat} />
          <StatRow label="Reproduccion" value={animal.reproduction.split(",")[0]} />
          {animal.speed && <StatRow label="Velocidad" value={animal.speed} />}
          <StatRow
            label="Estado"
            value={"● " + ConservationLabels[animal.conservationStatus]}
            valueColor={statusColor}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.green,
    borderRadius: 12,
    overflow: "hidden",
  },
  header: {
    backgroundColor: "#0a2010",
    borderBottomWidth: 2,
    borderBottomColor: Colors.green,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerId: {
    fontSize: 11,
    color: Colors.green,
    fontWeight: "700",
    letterSpacing: 1,
  },
  headerStatus: {
    fontSize: 10,
    fontWeight: "700",
  },
  imageArea: {
    backgroundColor: "#0a1a0c",
    paddingVertical: 24,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: Colors.green + "15",
  },
  emoji: {
    fontSize: 72,
  },
  pixelLabel: {
    fontSize: 8,
    color: Colors.muted,
    marginTop: 8,
    letterSpacing: 1,
    fontWeight: "600",
  },
  body: {
    padding: 16,
  },
  name: {
    fontSize: 14,
    color: Colors.green,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 2,
  },
  sci: {
    fontSize: 12,
    color: Colors.muted,
    fontStyle: "italic",
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    marginBottom: 12,
  },
  stats: {
    marginTop: 4,
  },
  // Compact variant
  compactCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.green + "20",
    borderRadius: 12,
    flexDirection: "row",
    overflow: "hidden",
  },
  compactLeft: {
    backgroundColor: "#0a1a0c",
    width: 72,
    alignItems: "center",
    justifyContent: "center",
    borderRightWidth: 1,
    borderRightColor: Colors.green + "15",
  },
  compactEmoji: {
    fontSize: 36,
  },
  compactRight: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  compactName: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  compactSci: {
    fontSize: 11,
    color: Colors.muted,
    fontStyle: "italic",
    marginBottom: 8,
  },
});
