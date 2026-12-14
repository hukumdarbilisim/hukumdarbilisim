import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { api, money, netPrice } from "../../src/api";
import { useStore } from "../../src/store";
import { BrandHeader, Button, colors } from "../../src/ui";

export default function QuoteScreen() {
  const { lines, setQty, dealer, token, clearLines } = useStore();
  const [customer, setCustomer] = useState(dealer?.company ?? "");
  const [phone, setPhone] = useState(dealer?.phone ?? "");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const discount = dealer?.discount_rate ?? 0;
  const listTotal = lines.reduce((sum, l) => sum + l.product.list_price * l.qty, 0);
  const net = netPrice(listTotal, discount);

  async function save() {
    setMessage("");
    try {
      const res = await api.submitQuote({
        customer_name: customer || "Misafir Kullanıcı",
        customer_phone: phone,
        note,
        discount_rate: discount,
        items: lines.map((l) => ({ code: l.product.code, name: l.product.name, qty: l.qty, list_price: l.product.list_price })),
      }, token);
      setMessage(`Teklif #${res.quote_id} kaydedildi. Net ${money(res.total_net)}.`);
      clearLines();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Teklif kaydedilemedi");
    }
  }

  return (
    <View style={styles.screen}>
      <BrandHeader title="Teklif" sub={discount ? `%${discount} bayi iskontosu` : "Liste fiyatı"} />
      <ScrollView contentContainerStyle={styles.body}>
        {lines.length === 0 ? <Text style={styles.empty}>Teklif listesi boş. Ürün veya barkod ekranından ekleyin.</Text> : null}
        {lines.map((l) => (
          <View key={l.product.code} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.code}>{l.product.code}</Text>
              <Text>{l.product.name}</Text>
              <Text style={styles.meta}>{money(l.product.list_price)} × {l.qty}</Text>
            </View>
            <Button label="−" tone="light" onPress={() => setQty(l.product.code, l.qty - 1)} />
            <Button label="+" tone="light" onPress={() => setQty(l.product.code, l.qty + 1)} />
          </View>
        ))}
        <Text style={styles.total}>Liste {money(listTotal)}</Text>
        <Text style={styles.total}>Net {money(net)}</Text>
        <TextInput value={customer} onChangeText={setCustomer} placeholder="Müşteri ünvanı" placeholderTextColor={colors.mute} style={styles.input} />
        <TextInput value={phone} onChangeText={setPhone} placeholder="Telefon" placeholderTextColor={colors.mute} style={styles.input} />
        <TextInput value={note} onChangeText={setNote} placeholder="Not" placeholderTextColor={colors.mute} style={styles.input} />
        <Text style={styles.empty}>Kaydetmek ödeme almaz. Bu bir fiyat talebidir.</Text>
        <Button label="Teklifi kaydet" tone="gold" onPress={save} />
        {message ? <Text>{message}</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 10 },
  empty: { color: colors.mute },
  row: { backgroundColor: "#fff", borderRadius: 14, padding: 12, flexDirection: "row", gap: 8, alignItems: "center", borderWidth: 1, borderColor: colors.line },
  code: { color: colors.red, fontWeight: "800" },
  meta: { color: colors.mute, fontSize: 12 },
  total: { fontWeight: "800", fontSize: 16 },
  input: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 12 },
});
