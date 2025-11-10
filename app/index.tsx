import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
// import the image asset as the default export (not a named import)
import logo2 from "../assets/images/logo2.png";


export default function Index() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(false);
      router.push('/calculadora');
    }, 3000);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <View style={styles.container}>
      {/* logo centered */}
      <Image source={logo2} style={styles.logoTop} resizeMode="contain" />
      <Text style={styles.title}>COOPEFACSA - PROYECCIONES</Text>
      {loading ? (
        <View style={styles.loaderCol}>
          <View style={styles.loaderRow}>
            <ActivityIndicator size="large" color="#2e8b57" />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  title: { fontSize: 20, fontWeight: "600", marginBottom: 20, color: "#4EAE39", textAlign: 'center' },
  button: { backgroundColor: "#2e8b57", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
  buttonText: { color: "white", fontWeight: "600" },
  loaderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  loadingText: { marginLeft: 12, color: "#333", fontSize: 16 },
  loaderCol: { alignItems: "center" },
  logo: { width: 140, height: 80, marginBottom: 12 },
  // increased size for the loading screen logo
  logoTop: { width: 220, height: 120, marginBottom: 20, marginTop: 0, alignSelf: 'center' },
});
