import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { api, money, netPrice, Product } from "../src/api";
import { useStore } from "../src/store";
import { BrandHeader, Button, colors } from "../src/ui";

export default function ProductScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { dealer, addLine } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [alts, setAlts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!code) return;
    api.scan(code).then((res) => { setProduct(res.product); setAlts(res.alternatives); }).catch((e: Error) => setError(e.message));
  }, [code]);

  const discount = dealer?.discount_rate ?? 0;
  const price = product ? (discount ? netPrice(product.list_price, discount) : product.list_price) : 0;

  return (
    <View style={styles.screen}>
      <BrandHeader title="Ürün" sub={code} />
      <ScrollView contentContainerStyle={styles.body}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
        {error ? <Text style={styles.err}>{error}</Text> : null}
        {product ? (
          <View style={styles.card}>
            <Text style={styles.code}>{product.code}</Text>
            <Text style={styles.name}>{product.name}</Text>
            <Text style={styles.price}>{money(price)}{discount ? `  liste ${money(product.list_price)}` : ""}</Text>
            <Text>Barkod {product.barcode}</Text>
            <Text>Stok {product.stock} · Koli {product.box_qty}</Text>
            <Text>{product.watt} · {product.kelvin} · {product.lumen} · {product.ip_rating}</Text>
            <Text>Katalog sayfa {product.catalog_page}</Text>
            <Button label="Teklife ekle" tone="gold" onPress={() => addLine(product)} />
            {alts.map((a) => <Text key={a.code} style={styles.alt}>Muadil {a.code} · {a.name} · stok {a.stock}</Text>)}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 8, borderWidth: 1, borderColor: colors.line },
  code: { color: colors.red, fontWeight: "800" },
  name: { fontSize: 22, fontWeight: "800", color: colors.ink },
  price: { fontSize: 20, fontWeight: "800" },
  err: { color: colors.red },
  alt: { color: colors.mute },
});
