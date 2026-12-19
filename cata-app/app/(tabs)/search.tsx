import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api, money, netPrice, Product } from "../../src/api";
import { useStore } from "../../src/store";
import { BrandHeader, Button, colors } from "../../src/ui";

const PAGE = 30;

export default function SearchScreen() {
  const params = useLocalSearchParams<{ category?: string; q?: string }>();
  const { dealer, addLine } = useStore();
  const [q, setQ] = useState(typeof params.q === "string" ? params.q : "");
  const [category, setCategory] = useState(typeof params.category === "string" ? params.category : "");
  const [categories, setCategories] = useState<string[]>([]);
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof params.q === "string") setQ(params.q);
    if (typeof params.category === "string") setCategory(params.category);
  }, [params.q, params.category]);

  useEffect(() => {
    api.bootstrap().then((data) => setCategories(data.categories.map((item) => item.category))).catch(() => undefined);
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => {
      setLoading(true);
      api.products({ q, category, limit: PAGE, offset: 0 })
        .then((res) => { setItems(res.products); setTotal(res.total); setError(""); })
        .catch((e: Error) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(handle);
  }, [q, category]);

  const discount = dealer?.discount_rate ?? 0;
  const visible = inStock ? items.filter((item) => item.stock > 0) : items;

  function loadMore() {
    if (loading || items.length >= total) return;
    setLoading(true);
    api.products({ q, category, limit: PAGE, offset: items.length })
      .then((res) => setItems((prev) => [...prev, ...res.products.filter((item) => !prev.some((row) => row.code === item.code))]))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }

  return (
    <View style={styles.screen}>
      <BrandHeader title="Katalog" sub={category || `${total} ürün`} />
      <TextInput value={q} onChangeText={setQ} placeholder="Kod, barkod, watt veya ürün adı" placeholderTextColor={colors.mute} style={styles.input} />
      <View style={styles.filters}>
        <Pressable style={[styles.chip, !category && styles.chipOn]} onPress={() => setCategory("")}>
          <Text style={[styles.chipText, !category && styles.chipTextOn]}>Tümü</Text>
        </Pressable>
        <Pressable style={[styles.chip, inStock && styles.chipOn]} onPress={() => setInStock((v) => !v)}>
          <Text style={[styles.chipText, inStock && styles.chipTextOn]}>Stokta</Text>
        </Pressable>
      </View>
      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cats}
        renderItem={({ item }) => (
          <Pressable style={[styles.chip, category === item && styles.chipOn]} onPress={() => setCategory(item)}>
            <Text style={[styles.chipText, category === item && styles.chipTextOn]}>{item}</Text>
          </Pressable>
        )}
      />
      {error ? <Text style={styles.err}>{error}</Text> : null}
      <FlatList
        data={visible}
        keyExtractor={(item) => item.code}
        contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 28 }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={<Text style={styles.empty}>{loading ? "Ürünler yükleniyor" : "Bu aramada ürün yok."}</Text>}
        ListFooterComponent={items.length < total ? <Button label={loading ? "Yükleniyor" : "Daha fazla ürün"} tone="light" onPress={loadMore} /> : undefined}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => router.push({ pathname: "/product", params: { code: item.code } })}>
            {item.image ? <Image source={{ uri: item.image }} style={styles.thumb} /> : <View style={styles.thumb} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.code}>{item.code}</Text>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.watt} · {item.lumen} · stok {item.stock} · koli {item.box_qty}</Text>
              <Text style={styles.price}>{money(discount ? netPrice(item.list_price, discount) : item.list_price)}</Text>
            </View>
            <Pressable style={styles.add} onPress={() => addLine(item)}>
              <Text style={styles.addText}>Ekle</Text>
            </Pressable>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  input: { marginHorizontal: 16, marginTop: 12, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 12, paddingVertical: 12 },
  filters: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingTop: 10 },
  cats: { gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  chip: { backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: colors.line },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { color: colors.ink, fontWeight: "700", fontSize: 12 },
  chipTextOn: { color: "#fff" },
  err: { color: colors.red, marginHorizontal: 16 },
  empty: { color: colors.mute, padding: 8 },
  row: { backgroundColor: "#fff", borderRadius: 14, padding: 10, flexDirection: "row", gap: 8, alignItems: "center", borderWidth: 1, borderColor: colors.line },
  thumb: { width: 56, height: 56, borderRadius: 10, backgroundColor: "#F3F0EC" },
  code: { color: colors.red, fontWeight: "800" },
  name: { fontWeight: "700", color: colors.ink, marginTop: 2 },
  meta: { color: colors.mute, fontSize: 12, marginTop: 2 },
  price: { fontWeight: "800", color: colors.ink, marginTop: 4 },
  add: { backgroundColor: "#E8F8EE", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  addText: { color: "#16A34A", fontWeight: "800" },
});
