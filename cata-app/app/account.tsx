import { router } from "expo-router";
import { useState } from "react";
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../src/api";
import { useStore } from "../src/store";
import { BrandHeader, Button, colors } from "../src/ui";

export default function AccountScreen() {
  const { dealer, token, setSession, clearSession } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [message, setMessage] = useState("");

  async function submit() {
    setMessage("");
    try {
      const res = mode === "login"
        ? await api.login(email.trim(), password)
        : await api.register({ name, company, email: email.trim(), phone, password });
      await setSession(res.token, res.dealer);
      setMessage("Giriş yapıldı.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "İşlem başarısız");
    }
  }

  async function remove() {
    if (!token) return;
    setMessage("");
    try {
      const res = await api.deleteAccount(token);
      await clearSession();
      setMessage(res.message);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Silinemedi");
    }
  }

  return (
    <View style={styles.screen}>
      <BrandHeader title="Bayi girişi" sub="İsteğe bağlı" />
      <ScrollView contentContainerStyle={styles.body}>
        <Button label="Geri" tone="light" onPress={() => router.back()} />
        {dealer ? (
          <View style={styles.card}>
            <Text style={styles.name}>{dealer.name}</Text>
            <Text>{dealer.company}</Text>
            <Text>{dealer.email}</Text>
            <Text>İskonto %{dealer.discount_rate}</Text>
            <Button label="Çıkış yap" tone="light" onPress={() => clearSession()} />
            <Button label="Hesabı sil" tone="gold" onPress={remove} />
            <Text style={styles.note}>Hesabı silmek bayi kaydını ve tekliflerini kalıcı olarak kaldırır.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.row}>
              <Button label="Giriş" tone={mode === "login" ? "dark" : "light"} onPress={() => setMode("login")} />
              <Button label="Kayıt" tone={mode === "register" ? "dark" : "light"} onPress={() => setMode("register")} />
            </View>
            {mode === "register" ? (
              <>
                <TextInput value={name} onChangeText={setName} placeholder="Ad" placeholderTextColor={colors.mute} style={styles.input} />
                <TextInput value={company} onChangeText={setCompany} placeholder="Firma" placeholderTextColor={colors.mute} style={styles.input} />
                <TextInput value={phone} onChangeText={setPhone} placeholder="Telefon" placeholderTextColor={colors.mute} style={styles.input} />
              </>
            ) : null}
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" placeholder="E-posta" placeholderTextColor={colors.mute} style={styles.input} />
            <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Şifre" placeholderTextColor={colors.mute} style={styles.input} />
            <Button label={mode === "login" ? "Giriş yap" : "Kayıt ol"} tone="gold" onPress={submit} />
          </View>
        )}
        {message ? <Text>{message}</Text> : null}
        <Button label="Gizlilik politikası" tone="light" onPress={() => Linking.openURL("https://sitedurum.com.tr/cata/legal/privacy.html")} />
        <Button label="Destek" tone="light" onPress={() => Linking.openURL("https://sitedurum.com.tr/cata/legal/support.html")} />
        <Button label="Hesap silme sayfası" tone="light" onPress={() => Linking.openURL("https://sitedurum.com.tr/cata/legal/delete-account.html")} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, gap: 10, borderWidth: 1, borderColor: colors.line },
  name: { fontSize: 20, fontWeight: "800" },
  row: { flexDirection: "row", gap: 8 },
  input: { backgroundColor: colors.paper, borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 12 },
  note: { color: colors.mute, fontSize: 12 },
});
