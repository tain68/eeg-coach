import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, TextInput } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { useSessionStore } from "../store/sessionStore";
import { BleService, DEFAULT_CHAR_UUID, DEFAULT_SERVICE_UUID } from "../services/ble";

type Props = NativeStackScreenProps<RootStackParamList, "Live">;

export default function LiveScreen({ navigation }: Props) {
  const s = useSessionStore();
  const ble = useMemo(() => new BleService(), []);
  const [devices, setDevices] = useState<{ id: string; name?: string | null }[]>([]);
  const [serviceUUID, setServiceUUID] = useState(DEFAULT_SERVICE_UUID);
  const [charUUID, setCharUUID] = useState(DEFAULT_CHAR_UUID);
  const [connectedId, setConnectedId] = useState<string | null>(null);

  // check-in
  const [mood, setMood] = useState("neutral");
  const [energy, setEnergy] = useState("3");
  const [tension, setTension] = useState("3");

  useEffect(() => {
    // auto upload every 10s
    const t = setInterval(() => {
      s.flushEvents().catch(() => {});
      s.flushSamples().catch(() => {});
      if (s.sessionId) s.refreshAnalysis().catch(() => {});
    }, 10000);
    return () => clearInterval(t);
  }, [s]);

  useEffect(() => {
    // simulator ticker (when enabled AND not connected)
    if (!s.simulator || connectedId) return;
    const t = setInterval(() => {
      const jitter = () => (Math.random() - 0.5) * 0.08;
      const next = {
        focus: clamp01(s.live.focus + jitter()),
        calm: clamp01(s.live.calm + jitter()),
        fatigue: clamp01(s.live.fatigue + jitter() * 0.6),
        volatility: clamp01(s.live.volatility + jitter()),
        quality: clamp01(0.6 + jitter() * 0.3),
      };
      s.setLive(next);
      if (s.mode === "device" && s.sessionId) {
        s.addSample({ ts: Date.now(), ...next });
      }
    }, 500);
    return () => clearInterval(t);
  }, [s, connectedId]);

  if (!s.sessionId) {
    return (
      <View style={styles.container}>
        <Text style={styles.p}>No session. Go back and start one.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={styles.card}>
        <Text style={styles.h1}>Live</Text>
        <Text style={styles.p}>{s.coachLine}</Text>

        <View style={styles.metricsGrid}>
          <Metric title="Focus" value={s.live.focus} />
          <Metric title="Calm" value={s.live.calm} />
          <Metric title="Fatigue" value={s.live.fatigue} />
          <Metric title="Volatility" value={s.live.volatility} />
          <Metric title="Quality" value={s.live.quality} />
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
          <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => s.requestAnalysis().catch(() => {})}>
            <Text style={styles.btnText}>Request analysis</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => s.devRunSync().catch(() => {})}>
            <Text style={styles.btnText}>Dev sync</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => navigation.navigate("Report")}>
            <Text style={[styles.btnText, styles.btnTextPrimary]}>Report</Text>
          </Pressable>
        </View>
      </View>

      {s.mode === "device" && (
        <View style={styles.card}>
          <Text style={styles.h2}>BLE (Device mode)</Text>
          <Text style={styles.p}>Set UUIDs to match your device. Scan → Connect → Watch notifications.</Text>

          <TextInput value={serviceUUID} onChangeText={setServiceUUID} style={styles.input} placeholder="Service UUID" />
          <TextInput value={charUUID} onChangeText={setCharUUID} style={styles.input} placeholder="Characteristic UUID" />

          <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
            <Pressable
              style={[styles.btn, styles.btnGhost]}
              onPress={async () => {
                const ds = await ble.scanOnce(6000);
                setDevices(ds.map((d) => ({ id: d.id, name: d.name })));
              }}
            >
              <Text style={styles.btnText}>Scan</Text>
            </Pressable>

            <Pressable
              style={[styles.btn, styles.btnGhost]}
              onPress={async () => {
                if (!connectedId) return;
                await ble.disconnect();
                setConnectedId(null);
              }}
            >
              <Text style={styles.btnText}>Disconnect</Text>
            </Pressable>
          </View>

          <View style={{ marginTop: 12, gap: 8 }}>
            {devices.map((d) => (
              <Pressable
                key={d.id}
                style={[styles.rowItem, connectedId === d.id && { borderColor: "#0F172A" }]}
                onPress={async () => {
                  await ble.connect(d.id);
                  setConnectedId(d.id);
                  // subscribe notifications
                  ble.watchMetrics(
                    serviceUUID,
                    charUUID,
                    (m) => {
                      s.setLive(m);
                      s.addSample({ ts: Date.now(), ...m });
                    },
                    (e) => console.warn("BLE watch error", e)
                  );
                }}
              >
                <Text style={{ fontWeight: "700", color: "#0F172A" }}>{d.name || "Unknown"}</Text>
                <Text style={{ color: "#64748B", fontSize: 12 }}>{d.id}</Text>
              </Pressable>
            ))}
            {devices.length === 0 && <Text style={styles.p}>No devices yet. Tap Scan.</Text>}
          </View>

          <Text style={[styles.p, { marginTop: 10 }]}>
            If you don't have the device yet, turn on Simulator in Settings.
          </Text>
        </View>
      )}

      {s.mode === "no_device" && (
        <View style={styles.card}>
          <Text style={styles.h2}>10s Check-in (No-device mode)</Text>
          <Text style={styles.p}>Enter mood/energy/tension → saved as events and used for proxy indexes.</Text>

          <Text style={styles.label}>Mood</Text>
          <TextInput value={mood} onChangeText={setMood} style={styles.input} placeholder="neutral/anxious/stressed..." />

          <Text style={styles.label}>Energy (0~5)</Text>
          <TextInput value={energy} onChangeText={setEnergy} style={styles.input} keyboardType="numeric" />

          <Text style={styles.label}>Tension (0~5)</Text>
          <TextInput value={tension} onChangeText={setTension} style={styles.input} keyboardType="numeric" />

          <Pressable
            style={[styles.btn, styles.btnPrimary, { marginTop: 10 }]}
            onPress={() => {
              s.addEvent({
                ts: Date.now(),
                type: "CHECKIN",
                data: { mood, energy: Number(energy), tension: Number(tension) },
              });
            }}
          >
            <Text style={[styles.btnText, styles.btnTextPrimary]}>Save check-in</Text>
          </Pressable>
        </View>
      )}

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable style={[styles.btn, styles.btnGhost, { flex: 1 }]} onPress={() => s.end().catch(() => {})}>
          <Text style={styles.btnText}>End session</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.btnGhost, { flex: 1 }]} onPress={() => navigation.navigate("Settings")}>
          <Text style={styles.btnText}>Settings</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Metric({ title, value }: { title: string; value: number }) {
  const pct = Math.round(value * 100);
  return (
    <View style={styles.metric}>
      <Text style={{ fontWeight: "700", color: "#0F172A" }}>{title}</Text>
      <Text style={{ color: "#64748B" }}>{pct}%</Text>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${pct}%` }]} />
      </View>
    </View>
  );
}

function clamp01(x: number) {
  if (Number.isNaN(x)) return 0;
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", padding: 18 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#E2E8F0", marginBottom: 12 },
  h1: { fontSize: 20, fontWeight: "800", color: "#0F172A" },
  h2: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  p: { color: "#475569", marginTop: 6 },
  btn: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, alignItems: "center" },
  btnPrimary: { backgroundColor: "#0F172A" },
  btnGhost: { backgroundColor: "#F1F5F9" },
  btnText: { fontWeight: "700", color: "#0F172A" },
  btnTextPrimary: { color: "#FFFFFF" },
  metricsGrid: { marginTop: 12, gap: 10 },
  metric: { backgroundColor: "#F8FAFC", borderRadius: 14, padding: 12, borderWidth: 1, borderColor: "#E2E8F0" },
  barBg: { height: 8, backgroundColor: "#E2E8F0", borderRadius: 999, marginTop: 8, overflow: "hidden" },
  barFill: { height: 8, backgroundColor: "#0F172A" },
  input: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 12, padding: 10, marginTop: 8 },
  label: { marginTop: 10, color: "#334155", fontWeight: "700" },
  rowItem: { padding: 12, borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0", backgroundColor: "#FFFFFF" },
});
