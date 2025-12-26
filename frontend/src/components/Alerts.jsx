import { useEffect, useState } from "react";
import { Alert, Snackbar, Stack } from "@mui/material";

export default function Alerts({ alerts }) {
  const latest = alerts?.[0];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (latest) setOpen(true);
  }, [latest?.ts]);

  const banner =
    latest?.level === "high"
      ? { severity: "error", text: `${latest.message} (p=${(latest.proba_attack ?? 0).toFixed(3)})` }
      : latest?.level === "medium"
      ? { severity: "warning", text: `${latest.message} (attack_rate=${((latest.attack_rate ?? 0) * 100).toFixed(1)}%)` }
      : null;

  return (
    <>
      {banner && (
        <Stack sx={{ mb: 2 }}>
          <Alert severity={banner.severity} variant="filled">
            {banner.text}
          </Alert>
        </Stack>
      )}

      <Snackbar open={open} autoHideDuration={3500} onClose={() => setOpen(false)}>
        {banner ? (
          <Alert severity={banner.severity} onClose={() => setOpen(false)} variant="filled">
            {banner.text}
          </Alert>
        ) : (
          <Alert severity="info" onClose={() => setOpen(false)} variant="filled">
            Alert received
          </Alert>
        )}
      </Snackbar>
    </>
  );
}
