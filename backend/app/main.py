import time
import asyncio
from pathlib import Path

import numpy as np
import pandas as pd
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from .schemas import PredictRequest, PredictResponse
from .model_loader import load_model
from .realtime import hub
from .metrics import metrics

DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "nslkdd_features.csv"

app = FastAPI(title="Real-time NSL-KDD IDS API", version="1.0.0")

# CORS (Vite)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model
model = load_model()
print("[BOOT] Model loaded:", type(model))

# Load dataset for traffic/sample (optional)
df_features = None
if DATA_PATH.exists():
    try:
        df_features = pd.read_csv(DATA_PATH)
        print(f"[BOOT] Loaded dataset: {DATA_PATH} shape={df_features.shape}")

        if df_features.shape[1] != 42:
            print(f"[BOOT][ERROR] Dataset must have 42 columns, got {df_features.shape[1]}")
            df_features = None
        else:
            print("[BOOT] Dataset OK: 42 columns detected")
    except Exception as e:
        print(f"[BOOT][ERROR] Failed to load dataset: {type(e).__name__}: {e}")
        df_features = None
else:
    print(f"[BOOT] Dataset not found at: {DATA_PATH} (traffic/sample will return 400)")

# HTTP log middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    t0 = time.time()
    resp = await call_next(request)
    ms = (time.time() - t0) * 1000.0
    print(f"[HTTP] {request.method} {request.url.path} -> {resp.status_code} ({ms:.1f}ms)")
    return resp

@app.on_event("startup")
async def startup():
    asyncio.create_task(hub.broadcaster())
    print("[STARTUP] Broadcaster started")

@app.get("/")
def root():
    return {"message": "Real-time NSL-KDD IDS API is running", "docs": "/docs", "health": "/health"}

@app.get("/health")
def health():
    return {"status": "ok"}

# WebSocket stream
@app.websocket("/ws/stream")
async def ws_stream(ws: WebSocket):
    await hub.connect(ws)
    print("[WS] client connected")
    try:
        while True:
            # keep alive (frontend may send ping)
            _ = await ws.receive_text()
    except WebSocketDisconnect:
        hub.disconnect(ws)
        print("[WS] client disconnected")

# Metrics endpoint
@app.get("/metrics")
def get_metrics():
    snap = metrics.snapshot()
    print(f"[METRICS] {snap}")
    return snap

# Live traffic sample
@app.get("/traffic/sample")
def traffic_sample():
    if df_features is None:
        detail = (
            "Dataset not loaded. Put a 42-column CSV into backend/data/nslkdd_features.csv. "
            f"Path={DATA_PATH}"
        )
        print(f"[TRAFFIC][ERROR] {detail}")
        raise HTTPException(status_code=400, detail=detail)

    row = df_features.sample(n=1).iloc[0].to_numpy().tolist()
    print(f"[TRAFFIC] sample generated, len={len(row)} first3={row[:3]}")

    try:
        row = [float(x) for x in row]
    except Exception as e:
        detail = f"Sample row contains non-numeric values: {type(e).__name__}: {e}"
        print(f"[TRAFFIC][ERROR] {detail}")
        raise HTTPException(status_code=400, detail=detail)

    if len(row) != 42:
        detail = f"Sample row must be 42 features, got {len(row)}"
        print(f"[TRAFFIC][ERROR] {detail}")
        raise HTTPException(status_code=400, detail=detail)

    return {"features": row}

# Predict (ASYNC ✅)
@app.post("/predict", response_model=PredictResponse)
async def predict(req: PredictRequest):
    t0 = time.time()

    print(f"[PREDICT] incoming features len={len(req.features)} first3={req.features[:3]}")

    if len(req.features) != 42:
        detail = f"Expected 42 features, got {len(req.features)}"
        print(f"[PREDICT][ERROR] {detail}")
        raise HTTPException(status_code=400, detail=detail)

    try:
        x = np.array(req.features, dtype=float).reshape(1, -1)
        if not np.isfinite(x).all():
            raise HTTPException(status_code=400, detail="features contain NaN/Inf")
    except HTTPException:
        raise
    except Exception as e:
        detail = f"Invalid features: {type(e).__name__}: {e}"
        print(f"[PREDICT][ERROR] {detail}")
        raise HTTPException(status_code=400, detail=detail)

    try:
        pred = int(model.predict(x)[0])

        proba_attack = None
        if hasattr(model, "predict_proba"):
            proba = model.predict_proba(x)[0]
            proba_attack = float(proba[1]) if len(proba) > 1 else float(proba[0])

        latency_ms = (time.time() - t0) * 1000.0
        ts = time.time()

        print(f"[PREDICT] pred={pred} proba_attack={proba_attack} latency_ms={latency_ms:.1f}")

        metrics.add(ts=ts, prediction=pred, proba_attack=proba_attack, latency_ms=latency_ms)

        # publish prediction
        await hub.publish({
            "type": "prediction",
            "ts": ts,
            "prediction": pred,
            "proba_attack": proba_attack,
            "latency_ms": latency_ms,
        })

        # high prob alert
        if proba_attack is not None and proba_attack >= 0.90:
            await hub.publish({
                "type": "alert",
                "ts": ts,
                "level": "high",
                "message": "High attack probability detected",
                "proba_attack": proba_attack
            })

        # spike alert
        spike = metrics.spike_alert(spike_window_sec=10, attack_rate_threshold=0.60)
        if spike:
            await hub.publish({
                "type": "alert",
                "ts": spike["ts"],
                "level": "medium",
                "message": "Possible attack spike",
                "window_sec": spike["window_sec"],
                "attack_rate": spike["attack_rate"],
            })

        # publish metrics snapshot
        snap = metrics.snapshot()
        await hub.publish({"type": "metrics", "ts": ts, **snap})

        return PredictResponse(prediction=pred, proba_attack=proba_attack, latency_ms=latency_ms)

    except HTTPException:
        raise
    except Exception as e:
        detail = f"{type(e).__name__}: {e}"
        print(f"[PREDICT][ERROR] {detail}")
        raise HTTPException(status_code=400, detail=detail)
