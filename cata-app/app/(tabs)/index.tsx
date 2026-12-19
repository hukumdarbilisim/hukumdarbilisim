import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, Bootstrap, LOGO_URL, netPrice, Product } from "../../src/api";
import { useStore } from "../../src/store";
import { colors } from "../../src/ui";

function lira(value: number) {
  return `${new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} ₺`;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { dealer, addLine, recent } = useStore();
  const [data, setData] = useState<Bootstrap | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const discount = dealer?.discount_rate ?? 0;
  const categories = data?.categories?.slice(0, 8) ?? [];
  const products = data?.featured_products ?? [];

  useEffect(() => {
    api.bootstrap().then(setData).catch((e: Error) => setError(e.message));
  }, []);

  function openSearch(category = "", q = query) {
    router.push({ pathname: "/search", params: { category, q } });
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.top, { paddingTop: Math.max(insets.top, 12) }]}>
          <View style={styles.brandRow}>
            <Image source={{ uri: LOGO_URL }} style={styles.logo} resizeMode="contain" />
            <Text style={styles.count}>{data ? `${data.total_products} ürün` : "Katalog"}</Text>
          </View>
          <View style={styles.search}>
            <Ionicons name="search" size={18} color="#9A938C" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => openSearch()}
              placeholder="Kod, barkod, watt veya ürün adı"
              placeholderTextColor="#A39C95"
              style={styles.searchInput}
              returnKeyType="search"
            />
            <Pressable style={styles.go} onPress={() => openSearch()}>
              <Text style={styles.goText}>Ara</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.body}>
          {error ? <Text style={styles.err}>{error}</Text> : null}

          <View style={styles.actions}>
            <Action title="Kod sorgula" sub="Fiyat ve stok" onPress={() => router.push("/scan")} />
            <Action title="Işık hesapla" sub="Adedi teklife ekle" onPress={() => router.push("/calc")} />
            <Action title="Karşılaştır" sub="İki ürün" onPress={() => router.push("/compare")} />
            <Action title="Teklif" sub="Ödeme yok" onPress={() => router.push("/quote")} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Pressable style={styles.chip} onPress={() => openSearch("", "")}>
              <Text style={styles.chipText}>Tüm katalog</Text>
            </Pressable>
            {categories.map((item) => (
              <Pressable key={item.category} style={styles.chip} onPress={() => openSearch(item.category, "")}>
                <Text style={styles.chipText}>{item.category} · {item.cnt}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {recent.length ? (
            <View style={styles.recent}>
              <Text style={styles.sectionTitle}>Son bakılanlar</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {recent.map((code) => (
                  <Pressable key={code} style={styles.recentChip} onPress={() => router.push({ pathname: "/product", params: { code } })}>
                    <Text style={styles.recentText}>{code}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Katalogdan ürünler</Text>
            <Text style={styles.sectionSide}>{discount > 0 ? `Bayi net (%${discount})` : "Liste fiyatı"}</Text>
          </View>

          {products.map((p) => (
            <ProductRow key={p.code} product={p} discount={discount} onAdd={() => addLine(p)} />
          ))}

          <Pressable style={styles.pdf} onPress={() => router.push("/catalog")}>
            <Text style={styles.pdfTitle}>{data?.active_catalog?.title || "PDF katalog"}</Text>
            <Text style={styles.pdfSub}>PDF uygulama içinde açılır{data?.active_catalog?.page_count ? ` · ${data.active_catalog.page_count} sayfa` : ""}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function ProductRow({ product, discount, onAdd }: { product: Product; discount: number; onAdd: () => void }) {
  const price = discount > 0 ? netPrice(product.list_price, discount) : product.list_price;
  return (
    <Pressable style={styles.card} onPress={() => router.push({ pathname: "/product", params: { code: product.code } })}>
      {product.image ? <Image source={{ uri: product.image }} style={styles.thumb} /> : <View style={styles.thumb} />}
      <View style={{ flex: 1 }}>
        <Text style={styles.code}>{product.code}</Text>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.meta}>{product.category} · stok {product.stock} · {product.watt} · {product.lumen}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{lira(price)}</Text>
          <Pressable style={styles.add} onPress={onAdd}>
            <Text style={styles.addText}>Teklife ekle</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function Action({ title, sub, onPress }: { title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable style={styles.action} onPress={onPress}>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSub}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F7F4F0" },
  top: { backgroundColor: "#1A171C", paddingHorizontal: 16, paddingBottom: 16 },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  logo: { width: 86, height: 30 },
  count: { color: "#E6C15A", fontWeight: "800" },
  search: { marginTop: 14, backgroundColor: "#fff", borderRadius: 16, flexDirection: "row", alignItems: "center", paddingLeft: 12, paddingRight: 6, height: 48, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink },
  go: { backgroundColor: "#E53935", borderRadius: 12, paddingHorizontal: 12, height: 36, justifyContent: "center" },
  goText: { color: "#fff", fontWeight: "800" },
  body: { padding: 14, gap: 12 },
  err: { color: colors.red },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  action: { width: "48%", flexGrow: 1, backgroundColor: "#fff", borderRadius: 16, padding: 12 },
  actionTitle: { fontWeight: "800", color: colors.ink },
  actionSub: { color: "#8A837C", fontSize: 12, marginTop: 2 },
  chips: { gap: 8, paddingVertical: 2 },
  chip: { backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { color: colors.ink, fontWeight: "700", fontSize: 12 },
  recent: { gap: 8 },
  recentChip: { backgroundColor: "#1A171C", borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  recentText: { color: "#fff", fontWeight: "800" },
  section: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontWeight: "800", fontSize: 16, color: colors.ink },
  sectionSide: { color: "#16A34A", fontWeight: "700", fontSize: 12 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 10, flexDirection: "row", gap: 10 },
  thumb: { width: 72, height: 72, borderRadius: 12, backgroundColor: "#F3F0EC" },
  code: { color: colors.red, fontWeight: "800" },
  name: { fontWeight: "800", color: colors.ink, marginTop: 2 },
  meta: { color: "#8A837C", fontSize: 12, marginTop: 2 },
  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  price: { fontWeight: "900", fontSize: 16, color: colors.ink },
  add: { backgroundColor: "#E8F8EE", borderRadius: 12, paddingHorizontal: 8, paddingVertical: 6 },
  addText: { color: "#16A34A", fontWeight: "800", fontSize: 12 },
  pdf: { backgroundColor: "#1A171C", borderRadius: 16, padding: 14 },
  pdfTitle: { color: "#fff", fontWeight: "800" },
  pdfSub: { color: "#C7C1BA", marginTop: 4 },
});
