import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { money } from "../src/api";
import { useStore } from "../src/store";
import { BrandHeader, Button, colors } from "../src/ui";

const ROWS: { label: string; value: (product: { code: string; name: string; category: string; list_price: number; stock: number; watt: string; kelvin: string; lumen: string; ip_rating: string; box_qty: number }) => string }[] = [
  { label: "Kod", value: (p) => p.code },
  { label: "Ürün", value: (p) => p.name },
  { label: "Kategori", value: (p) => p.category },
  { label: "Liste", value: (p) => money(p.list_price) },
  { label: "Stok", value: (p) => String(p.stock) },
  { label: "Watt", value: (p) => p.watt || "—" },
  { label: "Kelvin", value: (p) => p.kelvin || "—" },
  { label: "Lümen", value: (p) => p.lumen || "—" },
  { label: "IP", value: (p) => p.ip_rating || "—" },
  { label: "Koli", value: (p) => String(p.box_qty) },
];

export default function CompareScreen() {
  const { compare, clearCompare, addLine } = useStore();

  return (
    <View style={styles.screen}>
      <BrandHeader title="Karşılaştır" sub={compare.length === 2 ? "İki ürün yan yana" : "Ürün kartından iki ürün seçin"} />
      <ScrollView contentContainerStyle={styles.body}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
        {compare.length < 2 ? (
          <View style={styles.card}>
            <Text style={styles.lead}>Karşılaştırmak için iki ürünün kartında “Karşılaştırmaya ekle”ye basın. Şu an {compare.length} ürün seçili.</Text>
            <Button label="Katalogu aç" tone="gold" onPress={() => router.push("/search")} />
          </View>
        ) : (
          <View style={styles.card}>
            {ROWS.map((row) => (
              <View key={row.label} style={styles.row}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.cell}>{row.value(compare[0])}</Text>
                <Text style={styles.cell}>{row.value(compare[1])}</Text>
              </View>
            ))}
            <Button label={`${compare[0].code} teklife ekle`} tone="gold" onPress={() => addLine(compare[0])} />
            <Button label={`${compare[1].code} teklife ekle`} tone="gold" onPress={() => addLine(compare[1])} />
            <Button label="Seçimi temizle" tone="light" onPress={clearCompare} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 14, gap: 10, borderWidth: 1, borderColor: colors.line },
  lead: { color: colors.ink, lineHeight: 20 },
  row: { flexDirection: "row", gap: 8, borderBottomWidth: 1, borderBottomColor: colors.line, paddingBottom: 8 },
  label: { width: 72, color: colors.mute, fontWeight: "700" },
  cell: { flex: 1, color: colors.ink, fontWeight: "700" },
});
