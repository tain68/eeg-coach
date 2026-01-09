import { BleManager, Device } from "react-native-ble-plx";

/**
 * NOTE:
 * - Real devices vary. You must set SERVICE_UUID / CHAR_UUID to match your ESP32/headset.
 * - Payload should be small (e.g., 20~40 bytes).
 * - Here we assume a JSON string notification for MVP.
 *   For production, switch to binary parsing.
 */

export const DEFAULT_SERVICE_UUID = "0000ffff-0000-1000-8000-00805f9b34fb";
export const DEFAULT_CHAR_UUID    = "0000ff01-0000-1000-8000-00805f9b34fb";

export type Metrics = { focus: number; calm: number; fatigue: number; volatility: number; quality: number };

export class BleService {
  private manager = new BleManager();
  private device: Device | null = null;

  async scanOnce(timeoutMs = 8000): Promise<Device[]> {
    const found = new Map<string, Device>();
    return await new Promise((resolve) => {
      const sub = this.manager.onStateChange((state) => {
        if (state !== "PoweredOn") return;
        this.manager.startDeviceScan(null, { allowDuplicates: false }, (err, d) => {
          if (err || !d) return;
          if (d.name) found.set(d.id, d);
        });
      }, true);

      setTimeout(() => {
        this.manager.stopDeviceScan();
        sub.remove();
        resolve(Array.from(found.values()));
      }, timeoutMs);
    });
  }

  async connect(deviceId: string): Promise<void> {
    const d = await this.manager.connectToDevice(deviceId, { autoConnect: true });
    this.device = await d.discoverAllServicesAndCharacteristics();
  }

  async disconnect(): Promise<void> {
    if (this.device) {
      await this.manager.cancelDeviceConnection(this.device.id).catch(() => {});
      this.device = null;
    }
  }

  /**
   * Watch notifications. Expects base64 JSON: {"focus":0.6,"calm":0.5,...}
   */
  watchMetrics(
    serviceUUID: string,
    charUUID: string,
    onMetrics: (m: Metrics) => void,
    onError?: (e: any) => void
  ) {
    if (!this.device) throw new Error("Not connected");
    return this.device.monitorCharacteristicForService(serviceUUID, charUUID, (err, ch) => {
      if (err) return onError?.(err);
      if (!ch?.value) return;
      try {
        const json = atob(ch.value); // base64 -> string
        const obj = JSON.parse(json);
        const m: Metrics = {
          focus: clamp01(Number(obj.focus ?? 0.5)),
          calm: clamp01(Number(obj.calm ?? 0.5)),
          fatigue: clamp01(Number(obj.fatigue ?? 0.5)),
          volatility: clamp01(Number(obj.volatility ?? 0.5)),
          quality: clamp01(Number(obj.quality ?? 0.25)),
        };
        onMetrics(m);
      } catch (e) {
        onError?.(e);
      }
    });
  }
}

function clamp01(x: number) {
  if (Number.isNaN(x)) return 0;
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
