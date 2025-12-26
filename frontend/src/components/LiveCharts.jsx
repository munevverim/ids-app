import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, Grid, Typography } from "@mui/material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

function ChartCard({ title, children }) {
  return (
    <Card sx={{ borderRadius: 3 }}>
      <CardContent>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          {title}
        </Typography>
        <div style={{ width: "100%", height: 260 }}>{children}</div>
      </CardContent>
    </Card>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "rgba(10,14,30,0.92)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 12,
        padding: 10,
        color: "white",
      }}
    >
      <div style={{ opacity: 0.7, fontSize: 12, marginBottom: 6 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ fontSize: 13 }}>
          <span style={{ opacity: 0.75 }}>{p.name}:</span>{" "}
          <b>{Number(p.value).toFixed(2)}</b>
        </div>
      ))}
    </div>
  );
};

export default function LiveCharts({ metrics }) {
  const [series, setSeries] = useState([]);

  useEffect(() => {
    if (!metrics?.ts) return;

    const point = {
      t: new Date(metrics.ts * 1000).toLocaleTimeString(),
      attackRate: (metrics.attack_rate ?? 0) * 100,
      rps: metrics.rps ?? 0,
      p50: metrics.latency_p50 ?? 0,
      p95: metrics.latency_p95 ?? 0,
    };

    setSeries((prev) => [...prev, point].slice(-60));
  }, [metrics?.ts]);

  const common = useMemo(
    () => ({
      margin: { top: 10, right: 10, left: -10, bottom: 0 },
    }),
    []
  );

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <ChartCard title="Attack Rate (%) — Last 60s">
          <ResponsiveContainer>
            <AreaChart data={series} {...common}>
              <defs>
                <linearGradient id="gradAttack" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FB7185" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="#FB7185" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                name="Attack Rate"
                dataKey="attackRate"
                stroke="#FB7185"
                fill="url(#gradAttack)"
                strokeWidth={2.2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </Grid>

      <Grid item xs={12} md={6}>
        <ChartCard title="Throughput (RPS) — Last 60s">
          <ResponsiveContainer>
            <AreaChart data={series} {...common}>
              <defs>
                <linearGradient id="gradRps" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                name="RPS"
                dataKey="rps"
                stroke="#38BDF8"
                fill="url(#gradRps)"
                strokeWidth={2.2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </Grid>

      <Grid item xs={12}>
        <ChartCard title="Latency (ms) — p50 & p95">
          <ResponsiveContainer>
            <AreaChart data={series} {...common}>
              <defs>
                <linearGradient id="gradP50" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity={0.65} />
                  <stop offset="100%" stopColor="#22C55E" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="gradP95" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FBBF24" stopOpacity={0.65} />
                  <stop offset="100%" stopColor="#FBBF24" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                name="Latency p50"
                dataKey="p50"
                stroke="#22C55E"
                fill="url(#gradP50)"
                strokeWidth={2.2}
                dot={false}
              />
              <Area
                type="monotone"
                name="Latency p95"
                dataKey="p95"
                stroke="#FBBF24"
                fill="url(#gradP95)"
                strokeWidth={2.2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </Grid>
    </Grid>
  );
}
