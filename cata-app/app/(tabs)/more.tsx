import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useStore } from "../../src/store";
import { BrandHeader, Button, colors } from "../../src/ui";

export default function MoreScreen() {
  const { dealer } = useStore();
  return (
    <View style={styles.screen}>
      <BrandHeader title="Hesap" sub={dealer ? dealer.email : "Giriş yapmadan kullanılabilir"} />
      <View style={styles.body}>
        <Text style={styles.lead}>{dealer ? `${dealer.name}, %${dealer.discount_rate} iskonto uygulandı.` : "Misafir olarak katalog, kod sorgusu, karşılaştırma ve ışık hesabı açıktır. Bayi girişi isteğe bağlıdır."}</Text>
        <Button label={dealer ? "Hesabı yönet" : "Bayi girişi"} onPress={() => router.push("/account")} />
        <Text style={styles.lead}>{dealer ? "Hesabı yönet ekranında Hesabı kalıcı olarak sil, bayi kaydını ve teklifleri hemen siler." : "Bayi hesabı açılırsa, girişten sonra aynı ekrandan kalıcı olarak silinir. Web formu veya e-posta gerekmez."}</Text>
        <Button label="Aydınlatma hesaplayıcı" tone="light" onPress={() => router.push("/calc")} />
        <Button label="Ürün karşılaştır" tone="light" onPress={() => router.push("/compare")} />
        <Button label="PDF katalog" tone="light" onPress={() => router.push("/catalog")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12 },
  lead: { color: colors.ink, lineHeight: 20 },
});
