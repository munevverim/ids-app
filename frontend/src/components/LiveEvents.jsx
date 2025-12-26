import { Card, CardContent, Typography, Chip, Stack, Divider } from "@mui/material";

export default function LiveEvents({ events }) {
  return (
    <Card sx={{ borderRadius: 3, height: "calc(100vh - 150px)", position: "sticky", top: 90 }}>
      <CardContent sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle1">Live Events</Typography>
          <Chip size="small" label={`${events?.length ?? 0} items`} variant="outlined" />
        </Stack>

        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.65)", mt: 0.5 }}>
          Streaming predictions • Attack/Normal • Probability • Latency
        </Typography>

        <Divider sx={{ my: 1.5, borderColor: "rgba(255,255,255,0.10)" }} />

        <div
          style={{
            flex: 1,
            overflow: "auto",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            fontSize: 12.5,
            lineHeight: 1.7,
            paddingRight: 6,
          }}
        >
          {(events || []).map((e, i) => {
            const isAttack = e.prediction === 1;
            return (
              <div
                key={i}
                style={{
                  padding: "8px 10px",
                  borderRadius: 12,
                  marginBottom: 8,
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: isAttack ? "rgba(251,113,133,0.10)" : "rgba(34,197,94,0.08)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ opacity: 0.75 }}>
                    {new Date((e.ts || Date.now()) * 1000).toLocaleTimeString()}
                  </span>
                  <span style={{ fontWeight: 700, color: isAttack ? "#FB7185" : "#34D399" }}>
                    {isAttack ? "ATTACK" : "NORMAL"}
                  </span>
                </div>
                <div style={{ opacity: 0.85 }}>
                  p={Number(e.proba_attack ?? 0).toFixed(3)} • latency={Number(e.latency_ms ?? 0).toFixed(1)}ms
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
