import {
  AppBar,
  Box,
  Chip,
  Container,
  Toolbar,
  Typography,
  Grid,
  Stack,
} from "@mui/material";
import ShieldIcon from "@mui/icons-material/Shield";
import { useWsStream } from "../hooks/useWsStream";

import TrafficControls from "../components/TrafficControls";
import StatCards from "../components/StatCards";
import LiveCharts from "../components/LiveCharts";
import LiveEvents from "../components/LiveEvents";
import Alerts from "../components/Alerts";

export default function Dashboard() {
  const { connected, events, metrics, alerts } = useWsStream();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "radial-gradient(1200px 600px at 10% 10%, rgba(124,58,237,0.35), transparent 55%), radial-gradient(900px 500px at 90% 20%, rgba(34,197,94,0.25), transparent 55%), radial-gradient(900px 700px at 40% 110%, rgba(59,130,246,0.20), transparent 60%), #0B1020",
      }}
    >
      <AppBar position="sticky" elevation={0} sx={{ background: "rgba(10,14,30,0.55)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Toolbar>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
            <ShieldIcon />
            <Box>
              <Typography variant="subtitle1">Real-time IDS Dashboard</Typography>
              <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.70)" }}>
                NSL-KDD • Live inference stream • Metrics & alerts
              </Typography>
            </Box>
          </Stack>

          <Chip
            size="small"
            label={connected ? "WS Connected" : "WS Disconnected"}
            color={connected ? "success" : "default"}
            variant={connected ? "filled" : "outlined"}
          />
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Alerts alerts={alerts} />

        <Grid container spacing={2.2}>
          {/* Sol kolon: Kontroller + Stat kartları + Chartlar */}
          <Grid item xs={12} lg={8}>
            <Box sx={{ mb: 2 }}>
              <TrafficControls />
            </Box>

            <Box sx={{ mb: 2 }}>
              <StatCards metrics={metrics} />
            </Box>

            <LiveCharts metrics={metrics} />
          </Grid>

          {/* Sağ kolon: Live events */}
          <Grid item xs={12} lg={4}>
            <LiveEvents events={events} />
          </Grid>
        </Grid>

        <Typography
          variant="caption"
          sx={{ display: "block", mt: 2, color: "rgba(255,255,255,0.55)" }}
        >
          Tip: Start Live Traffic için backend/data/nslkdd_features.csv dosyası 42 sütunlu olmalı.
        </Typography>
      </Container>
    </Box>
  );
}
