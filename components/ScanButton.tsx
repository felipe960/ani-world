import { Pressable, Text, StyleSheet, View } from "react-native";
import { Colors } from "@/constants/colors";

interface ScanButtonProps {
  onPress: () => void;
  scanning?: boolean;
}

export function ScanButton({ onPress, scanning }: ScanButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        scanning && styles.scanning,
      ]}
      onPress={onPress}
      disabled={scanning}
    >
      <View style={styles.inner}>
        <Text style={styles.icon}>{scanning ? "⏳" : "📷"}</Text>
        <Text style={styles.text}>
          {scanning ? "IDENTIFICANDO..." : "ESCANEAR"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.green,
    borderRadius: 60,
    width: 120,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  pressed: {
    transform: [{ scale: 0.93 }],
    opacity: 0.9,
  },
  scanning: {
    backgroundColor: Colors.teal,
    opacity: 0.7,
  },
  inner: {
    alignItems: "center",
    gap: 4,
  },
  icon: {
    fontSize: 32,
  },
  text: {
    fontSize: 10,
    fontWeight: "900",
    color: Colors.dark,
    letterSpacing: 1,
  },
});
