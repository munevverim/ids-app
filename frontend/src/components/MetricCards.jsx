import Grid from "@mui/material/Grid";
import { Card, CardContent, Stack, Typography } from "@mui/material";

import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import QueryStatsOutlinedIcon from "@mui/icons-material/QueryStatsOutlined";

import { useMetricsStore } from "../stores/useMetricsStore.js";

function MetricCard({ icon, label, value, unit, accent }) {
  return (
    <Card
      sx={{
        height: 120,
        borderRadius: 4,
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.10)",
        backdropFilter: "blur(10px)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CardContent sx={{ height: "100%" }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              width: 34,
              height: 34,
              borderRadius: 2.5,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            {icon}
          </Stack>

          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {label}
          </Typography>
        </Stack>

        <Stack direction="row" alignItems="baseline" spacing={1}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            {value}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.75 }}>
            {unit}
          </Typography>
        </Stack>
      </CardContent>

      {/* accent bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: accent,
        }}
      />
    </Card>
  );
}

export default function MetricCards() {
  const m = useMetricsStore((s) => s.metrics);

  if (!m) return null;

  return (
    <Grid container spacing={2.5}>
      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          icon={<BoltOutlinedIcon fontSize="small" />}
          label="Throughput (RPS)"
          value={Number(m.rps ?? 0).toFixed(2)}
          unit=""
          accent="linear-gradient(90deg,#3b82f6,#06b6d4)"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          icon={<SecurityOutlinedIcon fontSize="small" />}
          label="Attack Rate (60s)"
          value={((m.attack_rate_60s ?? 0) * 100).toFixed(1)}
          unit="%"
          accent="linear-gradient(90deg,#ef4444,#fb7185)"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          icon={<SpeedOutlinedIcon fontSize="small" />}
          label="Latency p50"
          value={Number(m.latency_p50_ms ?? 0).toFixed(1)}
          unit="ms"
          accent="linear-gradient(90deg,#22c55e,#10b981)"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <MetricCard
          icon={<QueryStatsOutlinedIcon fontSize="small" />}
          label="Latency p95"
          value={Number(m.latency_p95_ms ?? 0).toFixed(1)}
          unit="ms"
          accent="linear-gradient(90deg,#f59e0b,#f97316)"
        />
      </Grid>
    </Grid>
  );
}
