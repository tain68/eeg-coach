import React from "react";
import { View, Text, Switch, StyleSheet, Pressable } from "react-native";
import { useSessionStore } from "../store/sessionStore";

export default function SettingsScreen() {
  const s = useSessionStore();
  return (
    <View style={styles.container}>
      <Text style={styles.h1}>Settings</Text>

      <View style={styles.card}>
        <Text style={styles.h2}>Simulator mode</Text>
        <Text style={styles.p}>When ON, generates fake metrics if BLE is not connected.</Text>
        <View style={styles.row}>
          <Text style={styles.p}>Simulator</Text>
          <Switch value={s.simulator} onValueChange={(v) => s.setSimulator(v)} />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h2}>Tips</Text>
        <Text style={styles.p}>BLE requires Dev Client. Run: expo prebuild → expo run:ios/android.</Text>
      </View>

      <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => s.reset?.()}>
        <Text style={styles.btnText}>Reset (store)</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#F8FAFC", gap: 12 },
  h1: { fontSize: 22, fontWeight: "700", color: "#0F172A" },
  h2: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  p: { color: "#475569", marginTop: 6 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#E2E8F0" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  btn: { paddingVertical: 14, paddingHorizontal: 14, borderRadius: 16, alignItems: "center" },
  btnGhost: { backgroundColor: "#F1F5F9" },
  btnText: { color: "#0F172A", fontWeight: "700" },
});
