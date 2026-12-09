import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { api, Catalog } from "../src/api";
import { BrandHeader, Button, colors } from "../src/ui";

export default function CatalogScreen() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.bootstrap().then((d) => setCatalog(d.active_catalog)).catch((e: Error) => setError(e.message));
  }, []);

  async function openPdf() {
    if (!catalog) return;
    await api.catalogHit(catalog.id).catch(() => undefined);
    await Linking.openURL(catalog.pdf_url);
  }

  return (
    <View style={styles.screen}>
      <BrandHeader title="Katalog" sub="Çevrimdışı kullanım için PDF" />
      <View style={styles.body}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
        {error ? <Text style={styles.err}>{error}</Text> : null}
        {catalog ? (
          <View style={styles.card}>
            <Text style={styles.title}>{catalog.title}</Text>
            <Text>{catalog.version}</Text>
            <Text>{catalog.page_count} sayfa · {catalog.file_size_mb} MB · {catalog.downloads} indirme</Text>
            <Button label="PDF kataloğu aç" tone="gold" onPress={openPdf} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 8, borderWidth: 1, borderColor: colors.line },
  title: { fontSize: 20, fontWeight: "800", color: colors.ink },
  err: { color: colors.red },
});
