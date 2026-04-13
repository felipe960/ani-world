import { View, Text, StyleSheet } from "react-native";
import { Colors } from "@/constants/colors";

interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
  color?: string;
}

export function ProgressBar({ current, total, label, color = Colors.green }: ProgressBarProps) {
  const pct = total > 0 ? (current / total) * 100 : 0;

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.count}>
            {current}<Text style={styles.total}>/{total}</Text>
          </Text>
        </View>
      )}
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.min(pct, 100)}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  label: {
    fontSize: 10,
    color: Colors.muted,
    fontWeight: "600",
    letterSpacing: 1,
  },
  count: {
    fontSize: 20,
    fontWeight: "900",
    color: Colors.green,
  },
  total: {
    fontSize: 14,
    color: Colors.muted,
    fontWeight: "400",
  },
  track: {
    height: 8,
    backgroundColor: Colors.green + "15",
    borderRadius: 6,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 6,
  },
});
