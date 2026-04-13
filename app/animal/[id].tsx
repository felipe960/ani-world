import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, ConservationLabels, DangerLabels, ClassLabels } from "@/constants/colors";
import { AnimalCard } from "@/components/AnimalCard";
import { StatRow } from "@/components/StatRow";
import { getSpriteForAnimal } from "@/constants/sprites";
import type { AnimalData } from "@/types/animal";

export default function AnimalDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; data: string }>();

  const animal: AnimalData | null = params.data
    ? JSON.parse(params.data)
    : null;

  if (!animal) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Animal no encontrado</Text>
          <Pressable style={styles.closeBtn} onPress={() => router.back()}>
            <Text style={styles.closeBtnText}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const statusColors: Record<string, string> = {
    LC: Colors.statusLC,
    NT: Colors.statusNT,
    VU: Colors.statusVU,
    EN: Colors.statusEN,
    CR: Colors.statusCR,
    EW: Colors.statusEW,
    EX: Colors.statusEX,
  };

  const dangerColors: Record<string, string> = {
    safe: Colors.dangerSafe,
    caution: Colors.dangerCaution,
    dangerous: Colors.dangerDangerous,
    deadly: Colors.dangerDeadly,
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Close button */}
      <View style={styles.topBar}>
        <Pressable style={styles.closeBtn} onPress={() => router.back()}>
          <Text style={styles.closeBtnText}>✕ Cerrar</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Full Pokedex Card */}
        <AnimalCard animal={animal} index={parseInt(animal.id.replace(/\D/g, "")) || 1} />

        {/* Detailed info sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>INFORMACION COMPLETA</Text>
          <View style={styles.infoCard}>
            <StatRow label="Nombre comun" value={animal.commonName} />
            <StatRow label="Nombre cientifico" value={animal.scientificName} />
            <StatRow label="Clase" value={ClassLabels[animal.animalClass]} />
            <StatRow label="Tamano" value={animal.size} />
            <StatRow label="Peso" value={animal.weight} />
            <StatRow label="Esperanza de vida" value={animal.lifespan} />
            <StatRow label="Dieta" value={animal.diet} />
            <StatRow label="Habitat" value={animal.habitat} />
            <StatRow label="Reproduccion" value={animal.reproduction} />
            {animal.speed && <StatRow label="Velocidad" value={animal.speed} />}
            <StatRow label="Region" value={animal.region} />
          </View>
        </View>

        {/* Conservation status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ESTADO DE CONSERVACION</Text>
          <View
            style={[
              styles.conservationCard,
              { borderLeftColor: statusColors[animal.conservationStatus] },
            ]}
          >
            <View style={styles.conservationRow}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusColors[animal.conservationStatus] },
                ]}
              />
              <Text
                style={[
                  styles.conservationStatus,
                  { color: statusColors[animal.conservationStatus] },
                ]}
              >
                {ConservationLabels[animal.conservationStatus]}
              </Text>
            </View>
            <Text style={styles.conservationDesc}>
              Clasificacion IUCN: {animal.conservationStatus}
            </Text>
          </View>
        </View>

        {/* Danger level */}
        {animal.dangerLevel !== "safe" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>NIVEL DE PELIGRO</Text>
            <View
              style={[
                styles.dangerCard,
                { borderLeftColor: dangerColors[animal.dangerLevel] },
              ]}
            >
              <Text
                style={[
                  styles.dangerLevel,
                  { color: dangerColors[animal.dangerLevel] },
                ]}
              >
                ⚠ {DangerLabels[animal.dangerLevel]}
              </Text>
            </View>
          </View>
        )}

        {/* Fun fact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DATO CURIOSO</Text>
          <View style={styles.factCard}>
            <Text style={styles.factEmoji}>💡</Text>
            <Text style={styles.factText}>{animal.funFact}</Text>
          </View>
        </View>

        {/* Human impact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>IMPACTO HUMANO</Text>
          <View style={styles.impactCard}>
            <Text style={styles.factEmoji}>🌿</Text>
            <Text style={styles.impactText}>{animal.humanImpact}</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.dark },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  closeBtn: {
    backgroundColor: Colors.card,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.green + "20",
  },
  closeBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.green,
  },
  content: { padding: 20, paddingTop: 0 },
  errorText: { color: Colors.red, fontSize: 16 },
  section: { marginTop: 20 },
  sectionTitle: {
    fontSize: 10,
    color: Colors.muted,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  infoCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.green + "10",
  },
  conservationCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.green + "10",
    borderLeftWidth: 4,
  },
  conservationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  conservationStatus: {
    fontSize: 15,
    fontWeight: "700",
  },
  conservationDesc: {
    fontSize: 12,
    color: Colors.muted,
  },
  dangerCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.red + "10",
    borderLeftWidth: 4,
  },
  dangerLevel: {
    fontSize: 15,
    fontWeight: "700",
  },
  factCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.blue + "15",
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  factEmoji: { fontSize: 22 },
  factText: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
    lineHeight: 20,
  },
  impactCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.orange + "15",
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  impactText: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
    lineHeight: 20,
  },
});
