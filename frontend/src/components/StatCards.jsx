import { Card, CardContent, Grid, Typography, Stack } from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import SecurityIcon from "@mui/icons-material/Security";
import SpeedIcon from "@mui/icons-material/Speed";

function Stat({ title, value, icon, accent }) {
  return (
    <Card sx={{ borderRadius: 3, overflow: "hidden" }}>
      <div
        style={{
          height: 4,
          background: accent,
        }}
      />
      <CardContent>
        <Stack direction="row" spacing={1.2} alignItems="center">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              background: "rgba(255,255,255,0.08)",
              display: "grid",
              placeItems: "center",
            }}
          >
            {icon}
          </div>
          <div style={{ flex: 1 }}>
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.70)" }}>
              {title}
            </Typography>
            <Typography variant="h5" sx={{ mt: 0.2 }}>
              {value}
            </Typography>
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function StatCards({ metrics }) {
  const rps = metrics?.rps ?? 0;
  const attackRate = metrics?.attack_rate ?? 0;
  const p50 = metrics?.latency_p50 ?? 0;
  const p95 = metrics?.latency_p95 ?? 0;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6} md={3}>
        <Stat
          title="Throughput (RPS)"
          value={rps.toFixed(2)}
          icon={<BoltIcon fontSize="small" />}
          accent="linear-gradient(90deg, #38BDF8, #A78BFA)"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Stat
          title="Attack Rate (60s)"
          value={`${(attackRate * 100).toFixed(1)}%`}
          icon={<SecurityIcon fontSize="small" />}
          accent="linear-gradient(90deg, #FB7185, #F97316)"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Stat
          title="Latency p50"
          value={`${p50.toFixed(1)} ms`}
          icon={<SpeedIcon fontSize="small" />}
          accent="linear-gradient(90deg, #22C55E, #34D399)"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Stat
          title="Latency p95"
          value={`${p95.toFixed(1)} ms`}
          icon={<SpeedIcon fontSize="small" />}
          accent="linear-gradient(90deg, #FBBF24, #F59E0B)"
        />
      </Grid>
    </Grid>
  );
}
