import { create } from "zustand";

const MAX_EVENTS = 200;
const MAX_POINTS = 60;

export const useMetricsStore = create((set, get) => ({
  // ===== UI =====
  events: [],

  metrics: {
    rps: 0,
    attack_rate_60s: 0,
    latency_p50_ms: 0,
    latency_p95_ms: 0,
  },

  // ===== charts =====
  series: {
    attack: [],
    rps: [],
    p50: [],
    p95: [],
  },

  // sliding window (60s)
  _window: [],

  pushEvent: (evt) => {
    const now = Date.now();

    // ---- events panel ----
    const events = [evt, ...get().events].slice(0, MAX_EVENTS);

    // ---- attack rate (60s) ----
    const win = [...get()._window, { ts: now, a: evt.is_attack ? 1 : 0 }]
      .filter((x) => now - x.ts <= 60_000);

    const attackRate60 =
      win.length === 0 ? 0 : win.reduce((s, x) => s + x.a, 0) / win.length;

    // ---- helpers ----
    const push = (arr, v) =>
      [...arr, { t: new Date(now).toLocaleTimeString(), v }].slice(-MAX_POINTS);

    const rps = evt.rps ?? get().metrics.rps;
    const p50 = evt.latency_ms ?? 0;
    const p95 = evt.latency_ms ?? 0;

    set({
      events,
      _window: win,

      metrics: {
        rps,
        attack_rate_60s: attackRate60,
        latency_p50_ms: p50,
        latency_p95_ms: p95,
      },

      series: {
        attack: push(get().series.attack, attackRate60 * 100),
        rps: push(get().series.rps, rps),
        p50: push(get().series.p50, p50),
        p95: push(get().series.p95, p95),
      },
    });
  },
}));
