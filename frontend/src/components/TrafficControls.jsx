import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { Button, Stack, Typography, Slider } from "@mui/material";

export default function TrafficControls() {
  const [running, setRunning] = useState(false);
  const [intervalMs, setIntervalMs] = useState(200);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!running) return;

    const tick = async () => {
      try {
        console.log("[TRAFFIC] tick...");

        const sample = await api.get("/traffic/sample");
        console.log("[TRAFFIC] sample response:", sample.data);

        const features = sample?.data?.features;

        if (!Array.isArray(features)) {
          console.error("[TRAFFIC][ERROR] sample.features is not an array:", features);
          return;
        }

        console.log("[TRAFFIC] features len:", features.length, "first3:", features.slice(0, 3));

        if (features.length !== 42) {
          console.error("[TRAFFIC][ERROR] Expected 42 features, got:", features.length, features);
          return;
        }

        const payload = { features: features.map((v) => Number(v)) };
        console.log("[PREDICT] sending payload len:", payload.features.length, "first3:", payload.features.slice(0, 3));

        const res = await api.post("/predict", payload);
        console.log("[PREDICT] response:", res.data);

      } catch (e) {
        // axios error detaylı log
        const status = e?.response?.status;
        const detail = e?.response?.data;
        console.error("[TRAFFIC][ERROR] request failed:", { status, detail, message: e.message });

        // dataset yoksa veya predict sürekli hata veriyorsa otomatik durdur
        setRunning(false);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    };

    timerRef.current = setInterval(tick, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running, intervalMs]);

  const stop = () => {
    setRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  return (
    <Stack direction="row" spacing={2} alignItems="center" sx={{ flexWrap: "wrap" }}>
      {!running ? (
        <Button variant="contained" onClick={() => setRunning(true)}>
          Start Live Traffic
        </Button>
      ) : (
        <Button variant="outlined" color="error" onClick={stop}>
          Stop
        </Button>
      )}

      <Typography variant="body2">Interval: {intervalMs} ms</Typography>
      <Slider
        value={intervalMs}
        min={100}
        max={1000}
        step={50}
        onChange={(_, v) => setIntervalMs(v)}
        sx={{ width: 220 }}
      />
    </Stack>
  );
}
