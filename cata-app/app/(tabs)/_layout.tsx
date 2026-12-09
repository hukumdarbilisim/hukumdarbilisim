import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { useStore } from "../../src/store";

export default function TabLayout() {
  const { lines } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#1A171C",
        tabBarInactiveTintColor: "#9A938C",
        tabBarStyle: { backgroundColor: "#fff", borderTopColor: "#F0EBE6", height: 68, paddingTop: 6, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Ana Sayfa", tabBarIcon: ({ color }) => <Ionicons name="home" size={22} color={String(color)} /> }} />
      <Tabs.Screen name="search" options={{ title: "Kataloglar", tabBarIcon: ({ color }) => <Ionicons name="albums-outline" size={22} color={String(color)} /> }} />
      <Tabs.Screen
        name="scan"
        options={{
          title: "Barkod Okut",
          tabBarLabelStyle: { color: "#E53935", fontSize: 11, fontWeight: "800" },
          tabBarIcon: () => (
            <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: "#E53935", marginBottom: 24, alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: "#fff" }}>
              <Ionicons name="scan" size={26} color="#fff" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="quote"
        options={{
          title: "Tekliflerim",
          tabBarBadge: lines.length || undefined,
          tabBarIcon: ({ color }) => <Ionicons name="document-text-outline" size={22} color={String(color)} />,
        }}
      />
      <Tabs.Screen name="more" options={{ title: "Bayi Hesabı", tabBarIcon: ({ color }) => <Ionicons name="person-outline" size={22} color={String(color)} /> }} />
    </Tabs>
  );
}

