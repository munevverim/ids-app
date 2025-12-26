import asyncio
from typing import Dict, Any, Set
from fastapi import WebSocket

class RealtimeHub:
    def __init__(self):
        self.connections: Set[WebSocket] = set()
        self.queue: asyncio.Queue[Dict[str, Any]] = asyncio.Queue()

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.connections.add(ws)

    def disconnect(self, ws: WebSocket):
        self.connections.discard(ws)

    async def publish(self, event: Dict[str, Any]):
        await self.queue.put(event)

    async def broadcaster(self):
        while True:
            event = await self.queue.get()
            dead = []
            for ws in list(self.connections):
                try:
                    await ws.send_json(event)
                except Exception:
                    dead.append(ws)
            for ws in dead:
                self.disconnect(ws)

hub = RealtimeHub()
