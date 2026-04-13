import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Colors } from "@/constants/colors";
import { getApiKey, setApiKey } from "@/services/storage";

export default function SettingsScreen() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getApiKey().then((k) => {
      if (k) setKey(k);
    });
  }, []);

  const handleSave = async () => {
    await setApiKey(key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>◀ Volver</Text>
        </Pressable>
        <Text style={styles.title}>CONFIGURACION</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* API Key */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>API KEY DE ANTHROPIC</Text>
          <Text style={styles.sectionDesc}>
            Necesaria para la identificacion real con IA. Sin ella, la app usa
            datos de demo.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="sk-ant-..."
            placeholderTextColor={Colors.dimmed}
            value={key}
            onChangeText={setKey}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Pressable
            style={[styles.saveBtn, !key.trim() && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!key.trim()}
          >
            <Text style={styles.saveBtnText}>
              {saved ? "✓ Guardado" : "Guardar API Key"}
            </Text>
          </Pressable>
        </View>

        {/* Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>COMO FUNCIONA</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>📷</Text>
              <Text style={styles.infoText}>
                Toma una foto o selecciona de tu galeria
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🤖</Text>
              <Text style={styles.infoText}>
                La IA (Claude Vision) identifica la especie exacta
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🎨</Text>
              <Text style={styles.infoText}>
                Se genera una ficha con pixel art unico
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>📋</Text>
              <Text style={styles.infoText}>
                El animal se guarda en tu Pokedex personal
              </Text>
            </View>
          </View>
        </View>

        {/* Mode info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MODOS</Text>
          <View style={styles.modeCard}>
            <Text style={styles.modeTitle}>🔓 Modo Demo (sin API key)</Text>
            <Text style={styles.modeDesc}>
              El scanner devuelve animales aleatorios de la base de datos local.
              Perfecto para explorar la app.
            </Text>
          </View>
          <View style={[styles.modeCard, { borderColor: Colors.green + "30" }]}>
            <Text style={styles.modeTitle}>🔑 Modo Real (con API key)</Text>
            <Text style={styles.modeDesc}>
              Claude Vision identifica animales reales de tus fotos. Necesitas
              una API key de Anthropic (anthropic.com).
            </Text>
          </View>
        </View>

        {/* Version */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>ANI-WORLD v1.0.0</Text>
          <Text style={styles.footerText}>Catch · Learn · Protect</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.dark },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backText: {
    fontSize: 14,
    color: Colors.green,
    fontWeight: "600",
  },
  title: {
    fontSize: 14,
    fontWeight: "900",
    color: Colors.green,
    letterSpacing: 2,
  },
  content: { padding: 20, paddingTop: 0 },
  section: { marginBottom: 28 },
  sectionTitle: {
    fontSize: 10,
    color: Colors.muted,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
  },
  sectionDesc: {
    fontSize: 13,
    color: Colors.muted,
    lineHeight: 18,
    marginBottom: 14,
  },
  input: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.green + "20",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.text,
    fontSize: 14,
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: Colors.green,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveBtnDisabled: {
    opacity: 0.4,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: Colors.dark,
  },
  infoCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.green + "10",
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  infoIcon: { fontSize: 20 },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
  },
  modeCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.green + "10",
  },
  modeTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 6,
  },
  modeDesc: {
    fontSize: 12,
    color: Colors.muted,
    lineHeight: 18,
  },
  footer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  footerText: {
    fontSize: 11,
    color: Colors.dimmed,
    marginBottom: 4,
  },
});
