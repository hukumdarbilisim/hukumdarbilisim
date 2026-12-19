import { Stack } from "expo-router";
import { StoreProvider } from "../src/store";
import { colors } from "../src/ui";

export default function RootLayout() {
  return (
    <StoreProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product" />
        <Stack.Screen name="catalog" />
        <Stack.Screen name="calc" />
        <Stack.Screen name="account" />
        <Stack.Screen name="compare" />
      </Stack>
    </StoreProvider>
  );
}
