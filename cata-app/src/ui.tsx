import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { LOGO_URL } from "./api";

export const colors = {
  ink: "#1A171C",
  gold: "#F5C35C",
  red: "#C62828",
  paper: "#F4F1EC",
  card: "#FFFFFF",
  line: "#E8E2DA",
  mute: "#6E6862",
};

export function BrandHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <View style={styles.header}>
      <Image source={{ uri: LOGO_URL }} style={styles.logo} resizeMode="contain" />
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

export function Button({ label, onPress, tone = "dark" }: { label: string; onPress: () => void; tone?: "dark" | "gold" | "light" }) {
  return (
    <Pressable onPress={onPress} style={[styles.btn, tone === "gold" && styles.gold, tone === "light" && styles.light]}>
      <Text style={[styles.btnText, tone !== "dark" && { color: colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.ink, paddingHorizontal: 16, paddingVertical: 14 },
  logo: { width: 92, height: 32, backgroundColor: colors.ink },
  title: { color: "#fff", fontSize: 18, fontWeight: "700" },
  sub: { color: "#C7C1BA", fontSize: 12, marginTop: 2 },
  btn: { backgroundColor: colors.ink, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, alignItems: "center" },
  gold: { backgroundColor: colors.gold },
  light: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  btnText: { color: "#fff", fontWeight: "700" },
});
