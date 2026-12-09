import { router } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { BrandHeader, Button, colors } from "../src/ui";

export default function CalcScreen() {
  const [area, setArea] = useState("24");
  const [lux, setLux] = useState("300");
  const [lumen, setLumen] = useState("3200");
  const count = useMemo(() => {
    const a = Number(area) || 0;
    const lx = Number(lux) || 0;
    const lm = Number(lumen) || 1;
    return Math.ceil((a * lx) / (lm * 0.7));
  }, [area, lux, lumen]);

  return (
    <View style={styles.screen}>
      <BrandHeader title="Aydınlatma hesabı" sub="Alan, lüks ve lümen" />
      <View style={styles.body}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
        <Text>Alan (m²)</Text>
        <TextInput value={area} onChangeText={setArea} keyboardType="decimal-pad" style={styles.input} />
        <Text>Hedef aydınlık (lux)</Text>
        <TextInput value={lux} onChangeText={setLux} keyboardType="decimal-pad" style={styles.input} />
        <Text>Armatür lümeni</Text>
        <TextInput value={lumen} onChangeText={setLumen} keyboardType="decimal-pad" style={styles.input} />
        <View style={styles.result}>
          <Text style={styles.resultLabel}>Önerilen adet</Text>
          <Text style={styles.resultValue}>{Number.isFinite(count) ? count : "—"}</Text>
          <Text style={styles.note}>Bakım faktörü 0,70 kabul edilmiştir. Mağaza için 500 lux, ofis için 300 lux başlangıç değeridir.</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 8 },
  input: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 12 },
  result: { marginTop: 8, backgroundColor: colors.ink, borderRadius: 16, padding: 16 },
  resultLabel: { color: colors.gold, fontWeight: "700" },
  resultValue: { color: "#fff", fontSize: 42, fontWeight: "800" },
  note: { color: "#C7C1BA", marginTop: 6 },
});
