import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { useSessionStore } from "../store/sessionStore";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  const s = useSessionStore();

  return (
    <View style={styles.container}>
      <Text style={styles.h1}>Start Session</Text>
      <Text style={styles.p}>Mobile supports BLE device mode (Dev Client). No-device mode works too.</Text>

      <View style={styles.card}>
        <Text style={styles.h2}>Mode</Text>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Pressable style={[styles.btn, s.mode === "no_device" && styles.btnPrimary]} onPress={() => s.setMode("no_device")}>
            <Text style={[styles.btnText, s.mode === "no_device" && styles.btnTextPrimary]}>No device</Text>
          </Pressable>
          <Pressable style={[styles.btn, s.mode === "device" && styles.btnPrimary]} onPress={() => s.setMode("device")}>
            <Text style={[styles.btnText, s.mode === "device" && styles.btnTextPrimary]}>Device</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h2}>Session type</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
          {["golf", "running", "work", "study", "pre-sleep"].map((x) => (
            <Pressable key={x} style={[styles.chip, s.sportType === x && styles.chipActive]} onPress={() => s.setSportType(x)}>
              <Text style={[styles.chipText, s.sportType === x && styles.chipTextActive]}>{x}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        style={[styles.btnBig, styles.btnPrimary]}
        onPress={async () => {
          await s.start();
          navigation.navigate("Live");
        }}
      >
        <Text style={[styles.btnText, styles.btnTextPrimary]}>Start</Text>
      </Pressable>

      <Pressable style={[styles.btnBig, styles.btnGhost]} onPress={() => navigation.navigate("Settings")}>
        <Text style={styles.btnText}>Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#F8FAFC", gap: 12 },
  h1: { fontSize: 22, fontWeight: "700", color: "#0F172A" },
  h2: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  p: { color: "#475569" },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#E2E8F0" },
  btn: { backgroundColor: "#F1F5F9", paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 },
  btnPrimary: { backgroundColor: "#0F172A" },
  btnText: { color: "#0F172A", fontWeight: "600" },
  btnTextPrimary: { color: "#FFFFFF" },
  btnBig: { paddingVertical: 14, paddingHorizontal: 14, borderRadius: 16, alignItems: "center" },
  btnGhost: { backgroundColor: "#F1F5F9" },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: "#F1F5F9" },
  chipActive: { backgroundColor: "#0F172A" },
  chipText: { color: "#0F172A", fontWeight: "600" },
  chipTextActive: { color: "#FFFFFF" },
});
