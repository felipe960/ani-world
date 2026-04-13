import { View, Text, StyleSheet } from "react-native";
import { Colors } from "@/constants/colors";

interface StatRowProps {
  label: string;
  value: string;
  valueColor?: string;
  icon?: string;
}

export function StatRow({ label, value, valueColor, icon }: StatRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>
        {icon ? icon + " " : ""}
        {label}
      </Text>
      <Text style={[styles.value, valueColor ? { color: valueColor } : null]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.green + "08",
  },
  label: {
    fontSize: 13,
    color: Colors.muted,
  },
  value: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
    flexShrink: 1,
    textAlign: "right",
    maxWidth: "60%",
  },
});
