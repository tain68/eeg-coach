import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { useSessionStore } from "../store/sessionStore";

export default function ReportScreen() {
  const s = useSessionStore();

  useEffect(() => {
    if (s.sessionId) s.refreshAnalysis().catch(() => {});
  }, [s.sessionId]);

  const cards = (s.analysis?.adviceJson as any)?.cards || [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={styles.card}>
        <Text style={styles.h1}>Session Report</Text>
        <Text style={styles.p}>{s.analysis ? `status: ${s.analysis.status}` : "No analysis yet."}</Text>
        {s.analysis?.advice ? <Text style={[styles.p, { marginTop: 10 }]}>{s.analysis.advice}</Text> : null}

        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Pressable style={[styles.btn, styles.btnGhost, { flex: 1 }]} onPress={() => s.refreshAnalysis().catch(() => {})}>
            <Text style={styles.btnText}>Refresh</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnGhost, { flex: 1 }]} onPress={() => s.devRunSync().catch(() => {})}>
            <Text style={styles.btnText}>Dev sync</Text>
          </Pressable>
        </View>
      </View>

      {cards.map((c: any, idx: number) => (
        <View key={idx} style={styles.card}>
          <Text style={styles.h2}>{c.title}</Text>
          <Text style={styles.p}>{c.why}</Text>
          {(c.doNow || []).map((x: string, i: number) => (
            <Text key={i} style={[styles.p, { marginTop: 6 }]}>• {x}</Text>
          ))}
          {c.safety ? <Text style={[styles.p, { marginTop: 10, fontSize: 12 }]}>{c.safety}</Text> : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", padding: 18 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#E2E8F0", marginBottom: 12 },
  h1: { fontSize: 20, fontWeight: "800", color: "#0F172A" },
  h2: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  p: { color: "#475569", marginTop: 6 },
  btn: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, alignItems: "center" },
  btnGhost: { backgroundColor: "#F1F5F9" },
  btnText: { fontWeight: "700", color: "#0F172A" },
});
