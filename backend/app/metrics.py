from collections import deque
import time
import numpy as np

class MetricsStore:
    """
    Son 60 saniye içinde gelen prediction eventlerinden:
    - RPS (requests/sec)
    - attack rate
    - latency p50/p95
    üretir.
    """
    def __init__(self, window_sec: int = 60):
        self.window_sec = window_sec
        self.events = deque()  # each: (ts, prediction, proba_attack, latency_ms)

    def _trim(self, now: float):
        cutoff = now - self.window_sec
        while self.events and self.events[0][0] < cutoff:
            self.events.popleft()

    def add(self, ts: float, prediction: int, proba_attack: float | None, latency_ms: float):
        self.events.append((ts, prediction, proba_attack, latency_ms))
        self._trim(ts)

    def snapshot(self):
        now = time.time()
        self._trim(now)

        n = len(self.events)
        if n == 0:
            return {
                "window_sec": self.window_sec,
                "count": 0,
                "rps": 0.0,
                "attack_rate": 0.0,
                "latency_p50": 0.0,
                "latency_p95": 0.0,
            }

        preds = np.array([e[1] for e in self.events], dtype=int)
        lat = np.array([e[3] for e in self.events], dtype=float)

        attack_rate = float((preds == 1).mean())
        rps = float(n / self.window_sec)
        p50 = float(np.percentile(lat, 50))
        p95 = float(np.percentile(lat, 95))

        return {
            "window_sec": self.window_sec,
            "count": n,
            "rps": rps,
            "attack_rate": attack_rate,
            "latency_p50": p50,
            "latency_p95": p95,
        }

    def spike_alert(self, spike_window_sec: int = 10, attack_rate_threshold: float = 0.6):
        """
        Son 10 saniyede attack rate > threshold ise spike alert döndür.
        """
        now = time.time()
        cutoff = now - spike_window_sec
        recent = [e for e in self.events if e[0] >= cutoff]
        if len(recent) < 5:  # çok az veriyle alert basmayalım
            return None

        preds = np.array([e[1] for e in recent], dtype=int)
        rate = float((preds == 1).mean())
        if rate >= attack_rate_threshold:
            return {"type": "spike_alert", "ts": now, "window_sec": spike_window_sec, "attack_rate": rate}
        return None

metrics = MetricsStore(window_sec=60)
