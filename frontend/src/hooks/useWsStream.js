import { useEffect, useRef, useState } from "react";
import { API_BASE } from "../api";

function toWsUrl(httpUrl) {
  return httpUrl.replace("https://", "wss://").replace("http://", "ws://");
}

export function useWsStream() {
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState([]); // prediction events
  const [metrics, setMetrics] = useState(null); // latest metrics event
  const [alerts, setAlerts] = useState([]); // latest alerts (queue)

  const wsRef = useRef(null);
  const pingTimerRef = useRef(null);

  useEffect(() => {
    const wsUrl = `${toWsUrl(API_BASE)}/ws/stream`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      // backend receive_text beklediği için bir mesaj gönder
      ws.send("hello");

      // 20sn’de bir ping
      pingTimerRef.current = setInterval(() => {
        try { ws.send("ping"); } catch {}
      }, 20000);
    };

    ws.onclose = () => {
      setConnected(false);
      if (pingTimerRef.current) clearInterval(pingTimerRef.current);
    };

    ws.onerror = () => {
      setConnected(false);
    };

    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);

        if (data.type === "prediction") {
          setEvents((prev) => [data, ...prev].slice(0, 80));
        } else if (data.type === "metrics") {
          setMetrics(data);
        } else if (data.type === "alert") {
          setAlerts((prev) => [data, ...prev].slice(0, 10));
        }
      } catch {
        // ignore
      }
    };

    return () => {
      if (pingTimerRef.current) clearInterval(pingTimerRef.current);
      try { ws.close(); } catch {}
    };
  }, []);

  return { connected, events, metrics, alerts };
}
