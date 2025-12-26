import { Box, Stack, Typography, Chip } from "@mui/material";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";

export default function Header() {
  return (
    <Box
      sx={{
        p: { xs: 2, md: 2.5 },
        borderRadius: 4,
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.10)",
        backdropFilter: "blur(10px)",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <ShieldOutlinedIcon sx={{ opacity: 0.9 }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
              Real-time IDS Dashboard
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.75 }}>
              NSL-KDD • Live inference stream • Metrics & alerts
            </Typography>
          </Box>
        </Stack>

        <Chip
          label="WS Status"
          variant="outlined"
          sx={{
            color: "rgba(255,255,255,0.85)",
            borderColor: "rgba(255,255,255,0.20)",
          }}
        />
      </Stack>
    </Box>
  );
}
