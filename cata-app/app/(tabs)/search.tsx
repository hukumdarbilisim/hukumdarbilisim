import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api, money, netPrice, Product } from "../../src/api";
import { useStore } from "../../src/store";
import { BrandHeader, colors } from "../../src/ui";

export default function SearchScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const { dealer } = useStore();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const category = typeof params.category === "string" ? params.category : "";

  useEffect(() => {
    const handle = setTimeout(() => {
      api.products({ q, category, limit: 40 })
        .then((res) => { setItems(res.products); setTotal(res.total); setError(""); })
        .catch((e: Error) => setError(e.message));
    }, 250);
    return () => clearTimeout(handle);
  }, [q, category]);

  const discount = dealer?.discount_rate ?? 0;

  return (
    <View style={styles.screen}>
      <BrandHeader title="Ürün arama" sub={category || `${total} ürün`} />
      <TextInput value={q} onChangeText={setQ} placeholder="Kod, barkod veya ürün adı" placeholderTextColor={colors.mute} style={styles.input} />
      {error ? <Text style={styles.err}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(item) => item.code}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => router.push({ pathname: "/product", params: { code: item.code } })}>
            <View style={{ flex: 1 }}>
              <Text style={styles.code}>{item.code}</Text>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.category} · koli {item.box_qty} · stok {item.stock}</Text>
            </View>
            <Text style={styles.price}>{money(discount ? netPrice(item.list_price, discount) : item.list_price)}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  input: { margin: 16, marginBottom: 0, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 12, paddingVertical: 12 },
  err: { color: colors.red, marginHorizontal: 16, marginTop: 8 },
  row: { backgroundColor: "#fff", borderRadius: 14, padding: 12, flexDirection: "row", gap: 8, borderWidth: 1, borderColor: colors.line },
  code: { color: colors.red, fontWeight: "800" },
  name: { fontWeight: "700", color: colors.ink, marginTop: 2 },
  meta: { color: colors.mute, fontSize: 12, marginTop: 2 },
  price: { fontWeight: "800", color: colors.ink },
});
