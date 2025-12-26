import { create } from "zustand";

const MAX_EVENTS = 120; // UI’da son 120 event

export const useStreamStore = create((set, get) => ({
  // ---- live events (panel) ----
  events: [],

  // ---- timeseries (charts) ----
  attackSeries: [],   // [{t, v}]
  rpsSeries: [],      // [{t, v}]
  p50Series: [],      // [{t, v}]
  p95Series: [],      // [{t, v}]

  // ---- metrics cards ----
  metrics: {
    rps: 0,
    attack_rate_60s: 0,
    latency_p50_ms: 0,
    latency_p95_ms: 0,
  },

  // sliding window: last 60s for attack rate
  _window: [], // [{ts, isAttack}]

  pushEvent: (evt) => {
    const now = Date.now();

    // update events
    const events = [evt, ...get().events].slice(0, MAX_EVENTS);

    // update 60s window for attack rate
    const win = [...get()._window, { ts: now, isAttack: evt.is_attack ? 1 : 0 }]
      .filter((x) => now - x.ts <= 60_000);

    const attackRate60 =
      win.length === 0 ? 0 : win.reduce((a, b) => a + b.isAttack, 0) / win.length;

    // update series (keep last 60 points)
    const pushPoint = (arr, v) => [...arr, { t: now, v }].slice(-60);

    const rps = evt.rps ?? get().metrics.rps ?? 0;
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
      attackSeries: pushPoint(get().attackSeries, attackRate60 * 100),
      rpsSeries: pushPoint(get().rpsSeries, rps),
      p50Series: pushPoint(get().p50Series, p50),
      p95Series: pushPoint(get().p95Series, p95),
    });
  },
}));
