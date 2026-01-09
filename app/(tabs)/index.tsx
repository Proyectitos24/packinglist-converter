import React, { useMemo, useState } from "react";
import { SafeAreaView, View, Text, Pressable, StyleSheet } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { parsePageText } from "@/scripts/services/parser/parsePage";
import { extractPdfPagesText } from "@/scripts/services/pdfs/extractPages";


type TipoKey =
  | "carne_y_pollo"
  | "refrigerado"
  | "almacen_central"
  | "caja_azul"
  | "seco"
  | "congelado";

const TIPOS: { key: TipoKey; label: string }[] = [
  { key: "carne_y_pollo", label: "Carne y pollo" },
  { key: "refrigerado", label: "Refrigerado" },
  { key: "almacen_central", label: "Almacén Central" },
  { key: "caja_azul", label: "Caja azul" },
  { key: "seco", label: "Seco" },
  { key: "congelado", label: "Congelado" },
];

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function HomeScreen() {
  const [pdf, setPdf] = useState<{ name: string; uri: string } | null>(null);
  const [tipo, setTipo] = useState<TipoKey>("seco");
  const [busy, setBusy] = useState(false);

  const fecha = useMemo(() => todayISO(), []);
  const previewName = useMemo(
    () => `packinglist_${tipo}_${fecha}_etq_<ETIQUETA>.db`,
    [tipo, fecha]
  );

  const pickPdf = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      multiple: false,
      copyToCacheDirectory: true,
    });

    if (res.canceled) return;

    const file = res.assets?.[0];
    if (!file?.uri) return;

    setPdf({
      name: file.name ?? "archivo.pdf",
      uri: file.uri,
    });
  };

  const onConvert = async () => {
    if (!pdf) return;
    setBusy(true);
    try {
      const pagesText = await extractPdfPagesText(pdf.uri);
      const parsed = pagesText.map(parsePageText).filter(Boolean);

      alert(`Páginas detectadas: ${parsed.length}`);
    } catch (e: any) {
      alert(e?.message ?? "Error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.card}>
        <Text style={styles.title}>PackingList Converter</Text>
        <Text style={styles.sub}>Selecciona un PDF y el tipo. (Android, modo tunnel por ahora)</Text>

        <View style={styles.section}>
          <Text style={styles.label}>PDF</Text>
          <Pressable style={styles.btn} onPress={pickPdf}>
            <Text style={styles.btnText}>Seleccionar PDF</Text>
          </Pressable>
          <Text style={styles.muted}>{pdf ? `✅ ${pdf.name}` : "Aún no seleccionaste ningún PDF"}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Tipo</Text>
          <View style={styles.chips}>
            {TIPOS.map((t) => {
              const active = t.key === tipo;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setTipo(t.key)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Fecha</Text>
          <Text style={styles.value}>{fecha}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Nombre final (ejemplo)</Text>
          <Text style={styles.value}>{previewName}</Text>
        </View>

        <Pressable
          style={[styles.btn, (!pdf || busy) && styles.btnDisabled]}
          disabled={!pdf || busy}
          onPress={onConvert}
        >
          <Text style={styles.btnText}>{busy ? "Procesando..." : "Convertir"}</Text>
        </Pressable>

        <Text style={styles.mutedSmall}>
          Nota: si el PDF tiene varias hojas, se generará 1 .db por ETIQUETA.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b1220", justifyContent: "center", padding: 16 },
  card: { backgroundColor: "#111a2e", borderRadius: 16, padding: 16, gap: 12 },
  title: { color: "white", fontSize: 22, fontWeight: "700" },
  sub: { color: "#b8c2d9" },
  section: { gap: 8 },
  label: { color: "#d7def0", fontWeight: "700" },
  value: { color: "white" },
  muted: { color: "#b8c2d9" },
  mutedSmall: { color: "#8fa0c6", marginTop: 6, fontSize: 12 },
  btn: { backgroundColor: "#2563eb", paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: "white", fontWeight: "700" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderColor: "#2b3a5f", paddingVertical: 8, paddingHorizontal: 10, borderRadius: 999 },
  chipActive: { backgroundColor: "#1f2a44", borderColor: "#7aa2ff" },
  chipText: { color: "#cbd5e1", fontWeight: "600" },
  chipTextActive: { color: "white" },
});
