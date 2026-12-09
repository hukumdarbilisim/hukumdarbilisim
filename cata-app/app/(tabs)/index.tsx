import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, Bootstrap, LOGO_URL, netPrice, Product } from "../../src/api";
import { useStore } from "../../src/store";
import { colors } from "../../src/ui";

const HOME_CODES = ["CT-5660", "CT-4690", "CT-4177"];

function lira(value: number) {
  return `${new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} ₺`;
}

function stockLabel(stock: number) {
  const n = new Intl.NumberFormat("tr-TR").format(stock);
  return stock <= 20 ? `Kritik Stok (${n})` : `Stokta (${n})`;
}

function specs(p: Product) {
  return [p.watt, p.kelvin, p.ip_rating, p.lumen, p.box_qty ? `Koli: ${p.box_qty}` : ""]
    .filter(Boolean)
    .join(" · ");
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { dealer, addLine } = useStore();
  const [data, setData] = useState<Bootstrap | null>(null);
  const [spotlight, setSpotlight] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [customerMode, setCustomerMode] = useState(true);
  const [category, setCategory] = useState("Tümü");
  const [error, setError] = useState("");

  useEffect(() => {
    api.bootstrap().then(setData).catch((e: Error) => setError(e.message));
    Promise.all(HOME_CODES.map((code) => api.scan(code).then((r) => r.product).catch(() => null))).then((rows) => setSpotlight(rows.filter((p): p is Product => !!p)));
  }, []);

  const discount = customerMode ? (dealer?.discount_rate || 35) : 0;
  const products = spotlight;

  const chips = ["Tümü", "LED Panel", "LED Ampul", "Sokak & Solar", "Şerit LED"];
  const notice = data?.notifications?.[0];

  function openSearch(nextCategory = category) {
    router.push({ pathname: "/search", params: { category: nextCategory === "Tümü" ? "" : nextCategory, q: query } });
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.top, { paddingTop: Math.max(insets.top, 12) }]}>
          <View style={styles.brandRow}>
            <Image source={{ uri: LOGO_URL }} style={styles.logo} resizeMode="contain" />
            <View style={styles.bayi}><Text style={styles.bayiText}>BAYİ</Text></View>
            <View style={{ flex: 1 }} />
            <Pressable style={styles.mode} onPress={() => setCustomerMode((v) => !v)}>
              <Ionicons name="eye-outline" size={14} color="#fff" />
              <Text style={styles.modeText}>Müşteri Modu</Text>
              <View style={[styles.switch, customerMode && styles.switchOn]}>
                <View style={[styles.knob, customerMode && styles.knobOn]} />
              </View>
            </Pressable>
            <Pressable style={styles.bell} onPress={() => router.push("/account")}>
              <Ionicons name="notifications-outline" size={20} color={colors.ink} />
              <View style={styles.badge}><Text style={styles.badgeText}>{data?.notifications?.length || 1}</Text></View>
            </Pressable>
          </View>
          <View style={styles.search}>
            <Ionicons name="search" size={18} color="#9A938C" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => openSearch()}
              placeholder="Kod (CT-5660), Watt veya ürün ara..."
              placeholderTextColor="#A39C95"
              style={styles.searchInput}
            />
            <Pressable style={styles.scanBtn} onPress={() => router.push("/scan")}>
              <Ionicons name="barcode-outline" size={16} color="#fff" />
              <Text style={styles.scanBtnText}>Barkod</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.body}>
          {error ? <Text style={styles.err}>{error}</Text> : null}
          <View style={styles.notice}>
            <View style={styles.noticeIcon}><Ionicons name="notifications" size={16} color="#E0A100" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.noticeTitle}>{notice?.title || "2026 Yeni Katalog & Fiyatlar Güncellendi"}</Text>
              <Text style={styles.noticeBody}>{notice?.body || "42 yeni ürün eklendi · Anlık stok bağlantısı aktif"}</Text>
            </View>
            <View style={styles.fresh}><Text style={styles.freshText}>Güncel</Text></View>
          </View>

          <View style={styles.hero}>
            <Image source={{ uri: data?.active_catalog?.cover_url }} style={styles.cover} />
            <View style={styles.pdfTag}><Text style={styles.pdfTagText}>PDF</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>GÜNCEL KATALOG · 2026</Text>
              <Text style={styles.heroTitle}>{data?.active_catalog?.title || "CATA 2026 Ürün Kataloğu"}</Text>
              <Text style={styles.heroMeta}>{data?.active_catalog?.page_count || 40} Sayfa  ·  ✓ Çevrimdışı Hazır</Text>
              <View style={styles.heroActions}>
                <Pressable style={styles.gold} onPress={() => router.push("/catalog")}>
                  <Ionicons name="document-text-outline" size={16} color={colors.ink} />
                  <Text style={styles.goldText}>PDF Kataloğu Aç</Text>
                </Pressable>
                <Pressable style={styles.share} onPress={() => router.push("/catalog")}>
                  <Ionicons name="share-outline" size={16} color="#fff" />
                  <Text style={styles.shareText}>Paylaş</Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <Action icon="barcode-outline" tint="#FDECEC" color="#E53935" title="Barkod / OCR" sub="Fiyat & Stok" onPress={() => router.push("/scan")} />
            <Action icon="document-text-outline" tint="#FFF6DE" color="#E0A100" title="Teklif Hazırla" sub="PDF & WP" onPress={() => router.push("/quote")} />
            <Action icon="bulb-outline" tint="#EAF2FF" color="#3B82F6" title="Işık Hesapla" sub="m² / Lümen" onPress={() => router.push("/calc")} />
            <Action icon="cube-outline" tint="#E9F9EF" color="#16A34A" title="Stok Takibi" sub="Gelince Bildir" onPress={() => router.push({ pathname: "/search", params: { category: "" } })} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {chips.map((chip) => (
              <Pressable key={chip} onPress={() => { setCategory(chip); openSearch(chip); }} style={[styles.chip, category === chip && styles.chipOn]}>
                <Text style={[styles.chipText, category === chip && styles.chipTextOn]}>{chip}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Yeni & Son Okutulan Ürünler</Text>
            <Text style={styles.sectionSide}>Bayi Net (%{discount || 35} isk.)</Text>
          </View>

          {products.map((p) => {
            const net = netPrice(p.list_price, discount || 35);
            const low = p.stock <= 20;
            return (
              <Pressable key={p.code} style={styles.card} onPress={() => router.push({ pathname: "/product", params: { code: p.code } })}>
                <View style={styles.thumbWrap}>
                  {p.image ? <Image source={{ uri: p.image }} style={styles.thumb} /> : <View style={styles.thumb} />}
                  {(p.is_new || p.name.toLowerCase().includes("premium")) ? (
                    <View style={[styles.flag, p.name.toLowerCase().includes("premium") && styles.flagGold]}>
                      <Text style={styles.flagText}>{p.name.toLowerCase().includes("premium") ? "PREMIUM" : "YENİ"}</Text>
                    </View>
                  ) : null}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.cardTop}>
                    <Text style={styles.code}>{p.code}</Text>
                    <View style={[styles.stock, low && styles.stockLow]}>
                      <View style={[styles.dot, low && styles.dotLow]} />
                      <Text style={[styles.stockText, low && styles.stockTextLow]}>{stockLabel(p.stock)}</Text>
                    </View>
                  </View>
                  <Text style={styles.productName}>{p.name}</Text>
                  <Text style={styles.spec}>{specs(p)}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.net}>{lira(net)}</Text>
                    <Text style={styles.list}>{lira(p.list_price)}</Text>
                    <View style={{ flex: 1 }} />
                    <Pressable style={styles.add} onPress={() => addLine(p)}>
                      <Ionicons name="chatbubble-ellipses-outline" size={14} color="#16A34A" />
                      <Text style={styles.addText}>+ Teklif</Text>
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function Action({ icon, tint, color, title, sub, onPress }: { icon: keyof typeof Ionicons.glyphMap; tint: string; color: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable style={styles.action} onPress={onPress}>
      <View style={[styles.actionIcon, { backgroundColor: tint }]}><Ionicons name={icon} size={20} color={color} /></View>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSub}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F7F4F0" },
  top: { backgroundColor: "#1A171C", paddingHorizontal: 16, paddingBottom: 16, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logo: { width: 86, height: 30 },
  bayi: { borderWidth: 1, borderColor: "#C9A227", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  bayiText: { color: "#E6C15A", fontSize: 10, fontWeight: "800" },
  mode: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#2A262E", borderRadius: 16, paddingLeft: 8, paddingRight: 4, paddingVertical: 4 },
  modeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  switch: { width: 34, height: 20, borderRadius: 10, backgroundColor: "#4A4550", padding: 2 },
  switchOn: { backgroundColor: "#3A3A3A" },
  knob: { width: 16, height: 16, borderRadius: 8, backgroundColor: "#fff" },
  knobOn: { marginLeft: 14 },
  bell: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: -4, right: -4, backgroundColor: "#E53935", borderRadius: 8, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  search: { marginTop: 14, backgroundColor: "#fff", borderRadius: 16, flexDirection: "row", alignItems: "center", paddingLeft: 12, paddingRight: 6, height: 48, gap: 8 },
  searchInput: { flex: 1, fontSize: 13, color: colors.ink },
  scanBtn: { backgroundColor: "#E53935", borderRadius: 12, paddingHorizontal: 10, height: 36, flexDirection: "row", alignItems: "center", gap: 4 },
  scanBtnText: { color: "#fff", fontWeight: "800", fontSize: 13 },
  body: { padding: 14, gap: 12 },
  err: { color: colors.red },
  notice: { backgroundColor: "#fff", borderRadius: 16, padding: 12, flexDirection: "row", gap: 10, alignItems: "center" },
  noticeIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#FFF6DE", alignItems: "center", justifyContent: "center" },
  noticeTitle: { fontWeight: "800", color: colors.ink, fontSize: 13 },
  noticeBody: { color: "#8A837C", fontSize: 12, marginTop: 2 },
  fresh: { backgroundColor: "#E8F8EE", borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 },
  freshText: { color: "#16A34A", fontWeight: "800", fontSize: 12 },
  hero: { backgroundColor: "#1A171C", borderRadius: 18, padding: 12, flexDirection: "row", gap: 10, overflow: "hidden" },
  cover: { width: 86, height: 112, borderRadius: 12, backgroundColor: "#111" },
  pdfTag: { position: "absolute", left: 22, bottom: 18, backgroundColor: "#E53935", borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 },
  pdfTagText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  kicker: { color: "#E6C15A", fontSize: 10, fontWeight: "800", letterSpacing: 0.4 },
  heroTitle: { color: "#fff", fontWeight: "800", fontSize: 16, marginTop: 4 },
  heroMeta: { color: "#C7C1BA", fontSize: 12, marginTop: 4 },
  heroActions: { flexDirection: "row", gap: 8, marginTop: 10 },
  gold: { backgroundColor: "#F5C35C", borderRadius: 12, paddingHorizontal: 10, height: 36, flexDirection: "row", alignItems: "center", gap: 6 },
  goldText: { fontWeight: "800", color: colors.ink, fontSize: 12 },
  share: { borderWidth: 1, borderColor: "#5C564F", borderRadius: 12, paddingHorizontal: 10, height: 36, flexDirection: "row", alignItems: "center", gap: 4 },
  shareText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  actions: { flexDirection: "row", gap: 8 },
  action: { flex: 1, backgroundColor: "#fff", borderRadius: 16, paddingVertical: 10, paddingHorizontal: 6, alignItems: "center" },
  actionIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actionTitle: { marginTop: 6, fontSize: 11, fontWeight: "800", color: colors.ink, textAlign: "center" },
  actionSub: { fontSize: 10, color: "#8A837C", textAlign: "center" },
  chips: { gap: 8, paddingVertical: 2 },
  chip: { backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8 },
  chipOn: { backgroundColor: colors.ink },
  chipText: { color: "#6E6862", fontWeight: "700" },
  chipTextOn: { color: "#fff" },
  section: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontWeight: "800", fontSize: 16, color: colors.ink },
  sectionSide: { color: "#16A34A", fontWeight: "700", fontSize: 12 },
  card: { backgroundColor: "#fff", borderRadius: 18, padding: 10, flexDirection: "row", gap: 10 },
  thumbWrap: { width: 72, height: 72 },
  thumb: { width: 72, height: 72, borderRadius: 14, backgroundColor: "#F3F0EC" },
  flag: { position: "absolute", top: 4, left: 4, backgroundColor: "#E53935", borderRadius: 6, paddingHorizontal: 4, paddingVertical: 1 },
  flagGold: { backgroundColor: "#E6C15A" },
  flagText: { color: "#fff", fontSize: 8, fontWeight: "800" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
  code: { color: colors.ink, fontWeight: "800" },
  stock: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#E8F8EE", borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  stockLow: { backgroundColor: "#FFF4E5" },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#16A34A" },
  dotLow: { backgroundColor: "#F59E0B" },
  stockText: { color: "#16A34A", fontSize: 11, fontWeight: "800" },
  stockTextLow: { color: "#D97706" },
  productName: { fontWeight: "800", color: colors.ink, marginTop: 2 },
  spec: { color: "#8A837C", fontSize: 11, marginTop: 2 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  net: { fontWeight: "900", fontSize: 18, color: colors.ink },
  list: { color: "#B0A9A2", textDecorationLine: "line-through", fontSize: 12 },
  add: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#E8F8EE", borderRadius: 12, paddingHorizontal: 8, paddingVertical: 6 },
  addText: { color: "#16A34A", fontWeight: "800", fontSize: 12 },
});
