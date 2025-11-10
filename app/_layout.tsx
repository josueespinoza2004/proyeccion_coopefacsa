import { Stack } from "expo-router";

export default function RootLayout() {
  // Hide the native stack header across screens so we control headers in-screen
  return <Stack screenOptions={{ headerShown: false }} />;
}
