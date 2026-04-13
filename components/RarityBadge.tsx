import { View, Text, StyleSheet } from "react-native";
import { Colors, RarityLabels } from "@/constants/colors";
import type { Rarity } from "@/types/animal";

const rarityColors: Record<Rarity, string> = {
  common: Colors.rarityCommon,
  uncommon: Colors.rarityUncommon,
  rare: Colors.rarityRare,
  legendary: Colors.rarityLegendary,
};

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  const color = rarityColors[rarity];
  return (
    <View style={[styles.badge, { borderColor: color + "50", backgroundColor: color + "15" }]}>
      <Text style={[styles.text, { color }]}>
        {rarity === "legendary" ? "★ " : ""}
        {RarityLabels[rarity]}
      </Text>
    </View>
  );
}

export function ClassBadge({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.badge, { borderColor: color + "50", backgroundColor: color + "15" }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

export function ConservationBadge({ status, label }: { status: string; label: string }) {
  const colorMap: Record<string, string> = {
    LC: Colors.statusLC,
    NT: Colors.statusNT,
    VU: Colors.statusVU,
    EN: Colors.statusEN,
    CR: Colors.statusCR,
    EW: Colors.statusEW,
    EX: Colors.statusEX,
  };
  const color = colorMap[status] || Colors.muted;
  return (
    <View style={[styles.badge, { borderColor: color + "50", backgroundColor: color + "15" }]}>
      <Text style={[styles.text, { color }]}>● {label}</Text>
    </View>
  );
}

export function DangerBadge({ level, label }: { level: string; label: string }) {
  const colorMap: Record<string, string> = {
    safe: Colors.dangerSafe,
    caution: Colors.dangerCaution,
    dangerous: Colors.dangerDangerous,
    deadly: Colors.dangerDeadly,
  };
  const color = colorMap[level] || Colors.muted;
  return (
    <View style={[styles.badge, { borderColor: color + "50", backgroundColor: color + "15" }]}>
      <Text style={[styles.text, { color }]}>
        {level === "deadly" ? "⚠ " : ""}
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  text: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
