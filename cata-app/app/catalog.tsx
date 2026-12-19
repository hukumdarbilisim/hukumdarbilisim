import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { api, Catalog } from "../src/api";
import { BrandHeader, Button, colors } from "../src/ui";

export default function CatalogScreen() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.bootstrap().then((d) => {
      setCatalog(d.active_catalog);
      if (d.active_catalog) api.catalogHit(d.active_catalog.id).catch(() => undefined);
    }).catch((e: Error) => setError(e.message));
  }, []);

  return (
    <View style={styles.screen}>
      <BrandHeader title="PDF katalog" sub={catalog ? `${catalog.page_count} sayfa · uygulama içinde` : "Yükleniyor"} />
      <View style={styles.bar}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
      </View>
      {error ? <Text style={styles.err}>{error}</Text> : null}
      {catalog ? (
        Platform.OS === "web" ? (
          <iframe title={catalog.title} src={catalog.pdf_url} style={{ flex: 1, borderWidth: 0, width: "100%", height: "100%" }} />
        ) : (
          <WebView source={{ uri: catalog.pdf_url }} style={styles.web} startInLoadingState />
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  bar: { paddingHorizontal: 16, paddingVertical: 8 },
  web: { flex: 1, backgroundColor: "#fff" },
  err: { color: colors.red, paddingHorizontal: 16 },
});
