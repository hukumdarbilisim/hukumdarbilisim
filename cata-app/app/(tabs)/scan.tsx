import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { api, money, netPrice, Product } from "../../src/api";
import { useStore } from "../../src/store";
import { BrandHeader, Button, colors } from "../../src/ui";

export default function ScanScreen() {
  const { dealer, addLine, remember } = useStore();
  const [code, setCode] = useState("CT-4229");
  const [product, setProduct] = useState<Product | null>(null);
  const [alts, setAlts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const discount = dealer?.discount_rate ?? 0;

  async function lookup() {
    setError("");
    try {
      const res = await api.scan(code.trim());
      setProduct(res.product);
      setAlts(res.alternatives);
      remember(res.product.code);
    } catch (e) {
      setProduct(null);
      setAlts([]);
      setError(e instanceof Error ? e.message : "Bulunamadı");
    }
  }

  const price = product ? (discount ? netPrice(product.list_price, discount) : product.list_price) : 0;

  return (
    <View style={styles.screen}>
      <BrandHeader title="Barkod ve CT kodu" sub="Anlık fiyat, stok, koli ve muadil" />
      <View style={styles.body}>
        <TextInput value={code} onChangeText={setCode} autoCapitalize="characters" style={styles.input} placeholder="CT- kodu veya barkod" placeholderTextColor={colors.mute} />
        <Button label="Sorgula" onPress={lookup} />
        <Text style={styles.note}>Ürün kodunu veya barkod numarasını yazın. Bu sürümde kamera yoktur.</Text>
        {error ? <Text style={styles.err}>{error}</Text> : null}
        {product ? (
          <View style={styles.card}>
            <Text style={styles.code}>{product.code}</Text>
            <Text style={styles.name}>{product.name}</Text>
            <Text style={styles.price}>{money(price)}</Text>
            <Text style={styles.meta}>Stok {product.stock} · Koli {product.box_qty} · {product.watt} · {product.lumen}</Text>
            <View style={styles.actions}>
              <Button label="Teklife ekle" tone="gold" onPress={() => addLine(product)} />
              <Button label="Detay" tone="light" onPress={() => router.push({ pathname: "/product", params: { code: product.code } })} />
            </View>
            {alts.length ? <Text style={styles.altTitle}>Muadil ürünler</Text> : null}
            {alts.map((a) => (
              <Text key={a.code} style={styles.alt} onPress={() => router.push({ pathname: "/product", params: { code: a.code } })}>{a.code} · {a.name} · stok {a.stock}</Text>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12 },
  input: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 12 },
  note: { color: colors.mute, fontSize: 12 },
  err: { color: colors.red },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 6, borderWidth: 1, borderColor: colors.line },
  code: { color: colors.red, fontWeight: "800" },
  name: { fontSize: 18, fontWeight: "800", color: colors.ink },
  price: { fontSize: 22, fontWeight: "800" },
  meta: { color: colors.mute },
  actions: { flexDirection: "row", gap: 8, marginTop: 8 },
  altTitle: { marginTop: 8, fontWeight: "800" },
  alt: { color: colors.ink },
});
