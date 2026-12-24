import { Stack } from "expo-router";

export default function RootLayout() {
  // medichan draws its own header and tab bar
  return <Stack screenOptions={{ headerShown: false }} />;
}
