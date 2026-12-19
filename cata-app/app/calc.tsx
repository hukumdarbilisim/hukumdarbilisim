import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { api, Product } from "../src/api";
import { lumenNumber, useStore } from "../src/store";
import { BrandHeader, Button, colors } from "../src/ui";

export default function CalcScreen() {
  const params = useLocalSearchParams<{ code?: string; lumen?: string }>();
  const { addLine } = useStore();
  const [area, setArea] = useState("24");
  const [lux, setLux] = useState("300");
  const [lumen, setLumen] = useState(typeof params.lumen === "string" && params.lumen ? params.lumen : "3200");
  const [product, setProduct] = useState<Product | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const code = typeof params.code === "string" ? params.code : "";
    if (!code) return;
    api.scan(code).then((res) => {
      setProduct(res.product);
      const parsed = lumenNumber(res.product.lumen);
      if (parsed) setLumen(String(parsed));
    }).catch(() => undefined);
  }, [params.code]);

  const count = useMemo(() => {
    const a = Number(area) || 0;
    const lx = Number(lux) || 0;
    const lm = Number(lumen) || 0;
    if (!a || !lx || !lm) return 0;
    return Math.ceil((a * lx) / (lm * 0.7));
  }, [area, lux, lumen]);

  return (
    <View style={styles.screen}>
      <BrandHeader title="Aydınlatma hesabı" sub={product ? product.code : "Alan, lüks ve lümen"} />
      <View style={styles.body}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
        {product ? <Text style={styles.product}>{product.name} · {product.lumen}</Text> : <Text style={styles.product}>Katalogdan bir ürün seçerseniz lümen değeri buraya gelir.</Text>}
        <Button label="Katalogdan ürün seç" tone="light" onPress={() => router.push("/search")} />
        <Text>Alan (m²)</Text>
        <TextInput value={area} onChangeText={setArea} keyboardType="decimal-pad" style={styles.input} />
        <Text>Hedef aydınlık (lux)</Text>
        <TextInput value={lux} onChangeText={setLux} keyboardType="decimal-pad" style={styles.input} />
        <Text>Armatür lümeni</Text>
        <TextInput value={lumen} onChangeText={setLumen} keyboardType="decimal-pad" style={styles.input} />
        <View style={styles.result}>
          <Text style={styles.resultLabel}>Önerilen adet</Text>
          <Text style={styles.resultValue}>{count || "—"}</Text>
          <Text style={styles.note}>Bakım faktörü 0,70. Mağaza için 500 lux, ofis için 300 lux başlangıç değeridir.</Text>
        </View>
        {product && count > 0 ? (
          <Button
            label={`${count} adedi teklife ekle`}
            tone="gold"
            onPress={() => {
              addLine(product, count);
              setMessage(`${product.code} için ${count} adet teklife eklendi.`);
            }}
          />
        ) : null}
        {message ? <Text>{message}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 8 },
  product: { color: colors.ink, fontWeight: "700" },
  input: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 12 },
  result: { marginTop: 8, backgroundColor: colors.ink, borderRadius: 16, padding: 16 },
  resultLabel: { color: colors.gold, fontWeight: "700" },
  resultValue: { color: "#fff", fontSize: 42, fontWeight: "800" },
  note: { color: "#C7C1BA", marginTop: 6 },
});
