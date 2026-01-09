export type Session = {
  id: string;
  source: "eeg" | "no_device" | "mixed";
  sport_type?: string | null;
  start_ts: number;
  end_ts?: number | null;
  aggregates?: Record<string, unknown>;
};
