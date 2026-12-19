import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { api, money, netPrice, Product } from "../src/api";
import { lumenNumber, useStore } from "../src/store";
import { BrandHeader, Button, colors } from "../src/ui";

export default function ProductScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { dealer, addLine, remember, toggleCompare, compare } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [alts, setAlts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!code) return;
    remember(code);
    api.scan(code).then((res) => { setProduct(res.product); setAlts(res.alternatives); }).catch((e: Error) => setError(e.message));
  }, [code]);

  const discount = dealer?.discount_rate ?? 0;
  const price = product ? (discount ? netPrice(product.list_price, discount) : product.list_price) : 0;
  const compared = product ? compare.some((item) => item.code === product.code) : false;
  const lumen = product ? lumenNumber(product.lumen) : 0;

  return (
    <View style={styles.screen}>
      <BrandHeader title="Ürün" sub={code} />
      <ScrollView contentContainerStyle={styles.body}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
        {error ? <Text style={styles.err}>{error}</Text> : null}
        {product ? (
          <View style={styles.card}>
            {product.image ? <Image source={{ uri: product.image }} style={styles.image} resizeMode="contain" /> : null}
            <Text style={styles.code}>{product.code}</Text>
            <Text style={styles.name}>{product.name}</Text>
            <Text style={styles.price}>{money(price)}{discount ? `  liste ${money(product.list_price)}` : ""}</Text>
            <Text>Barkod {product.barcode}</Text>
            <Text>Kategori {product.category}</Text>
            <Text>Stok {product.stock} · Koli {product.box_qty}</Text>
            <Text>{product.watt} · {product.kelvin} · {product.lumen} · {product.ip_rating}</Text>
            <Text>Katalog sayfa {product.catalog_page}</Text>
            <Button label="Teklife ekle" tone="gold" onPress={() => addLine(product)} />
            <Button label={compared ? "Karşılaştırmadan çıkar" : "Karşılaştırmaya ekle"} tone="light" onPress={() => toggleCompare(product)} />
            {compare.length === 2 ? <Button label="İki ürünü karşılaştır" onPress={() => router.push("/compare")} /> : null}
            {lumen > 0 ? (
              <Button
                label="Bu ürünle ışık hesabı"
                tone="light"
                onPress={() => router.push({ pathname: "/calc", params: { code: product.code, lumen: String(lumen) } })}
              />
            ) : null}
            {alts.length ? <Text style={styles.altTitle}>Muadil ürünler</Text> : null}
            {alts.map((item) => (
              <Pressable key={item.code} style={styles.alt} onPress={() => router.push({ pathname: "/product", params: { code: item.code } })}>
                <Text style={styles.altCode}>{item.code}</Text>
                <Text style={styles.altName}>{item.name}</Text>
                <Text style={styles.meta}>Stok {item.stock} · {money(item.list_price)}</Text>
              </Pressable>
            ))}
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
  image: { width: "100%", height: 180, backgroundColor: "#F7F4F0", borderRadius: 12 },
  code: { color: colors.red, fontWeight: "800" },
  name: { fontSize: 22, fontWeight: "800", color: colors.ink },
  price: { fontSize: 20, fontWeight: "800" },
  err: { color: colors.red },
  altTitle: { marginTop: 8, fontWeight: "800", color: colors.ink },
  alt: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8 },
  altCode: { color: colors.red, fontWeight: "800" },
  altName: { fontWeight: "700", color: colors.ink },
  meta: { color: colors.mute, fontSize: 12 },
});
