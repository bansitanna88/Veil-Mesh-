import asyncio
from datetime import datetime, timezone

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from core.crypto import DEMO_KEYRING, MeshCrypto
from core.protocol import MessageCache

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

crypto = MeshCrypto(DEMO_KEYRING["bridge"], node_id="bridge")
cache = MessageCache()

ALERTS_STORE = []
CONNECTED_SOCKETS = set()
TEAM_MESSAGES = []
TEAM_ACTIONS = [
    {
        "id": "cmd-101",
        "team": "Bravo Team",
        "channel": "operations",
        "action": "Hold ridge checkpoint and maintain visual surveillance.",
        "status": "pending",
        "priority": "high",
        "timestamp": "10:48 UTC",
    },
    {
        "id": "cmd-102",
        "team": "Logistics",
        "channel": "logistics",
        "action": "Advance fuel convoy to east depot before 12:15 UTC.",
        "status": "acknowledged",
        "priority": "medium",
        "timestamp": "10:32 UTC",
    },
]
CHAT_SOCKETS = set()


class TeamMessagePayload(BaseModel):
    fromTeam: str
    toTeam: str
    channel: str = "operations"
    message: str
    priority: str = "normal"


class TeamActionPayload(BaseModel):
    team: str
    channel: str = "operations"
    action: str
    priority: str = "normal"
    status: str = "pending"


class BridgeDatagramProtocol(asyncio.DatagramProtocol):
    def datagram_received(self, data: bytes, addr):
        try:
            envelope = crypto.decrypt_payload(data)
            msg_id = envelope["msg_id"]

            if not crypto.verify_envelope(envelope):
                print(f"[BRIDGE] Dropped {msg_id[:8]}: invalid node signature")
                return

            if not cache.is_duplicate(msg_id):
                print(f"[BRIDGE] Decrypted alert from {envelope['origin_node']} ({envelope['payload']['type']})")
                ALERTS_STORE.insert(0, envelope)
                if len(ALERTS_STORE) > 200:
                    ALERTS_STORE.pop()

                asyncio.create_task(broadcast_to_clients(envelope))
        except Exception as e:
            print(f"[BRIDGE ERROR] Decryption failed: {e}")


async def broadcast_to_clients(envelope: dict):
    for ws in list(CONNECTED_SOCKETS):
        try:
            await ws.send_json(envelope)
        except Exception:
            CONNECTED_SOCKETS.discard(ws)


async def broadcast_chat_message(message: dict):
    payload = {"type": "message", "message": message}
    for ws in list(CHAT_SOCKETS):
        try:
            await ws.send_json(payload)
        except Exception:
            CHAT_SOCKETS.discard(ws)


@app.on_event("startup")
async def startup():
    loop = asyncio.get_running_loop()
    await loop.create_datagram_endpoint(
        lambda: BridgeDatagramProtocol(),
        local_addr=("127.0.0.1", 5000),
    )
    asyncio.create_task(inject_demo_alerts())


async def inject_demo_alerts():
    """Inject periodic demo alerts for demo/judge presentation mode."""
    await asyncio.sleep(3)
    while True:
        try:
            import time
            alert_envelope = {
                "msg_id": f"demo-{int(time.time() * 1000)}",
                "ttl": 3,
                "origin_node": "node-1",
                "sender": "node-1",
                "key_id": "node-1",
                "payload": {
                    "type": "threat",
                    "label": "person",
                    "confidence": 0.88 + (time.time() % 0.1),
                    "bearing": 220,
                    "source": "demo_stream",
                },
                "timestamp": time.time(),
            }
            alert_envelope["signature"] = crypto._sign_payload(alert_envelope)
            ALERTS_STORE.insert(0, alert_envelope)
            if len(ALERTS_STORE) > 200:
                ALERTS_STORE.pop()
            await broadcast_to_clients(alert_envelope)
            print(f"[BRIDGE DEMO] Injected demo alert {alert_envelope['msg_id'][:12]}")
            await asyncio.sleep(8)
        except Exception as e:
            print(f"[BRIDGE DEMO ERROR] {e}")
            await asyncio.sleep(1)


@app.get("/alerts")
async def get_alerts():
    return ALERTS_STORE


@app.get("/team-messages")
async def get_team_messages():
    return TEAM_MESSAGES


@app.get("/team-actions")
async def get_team_actions():
    return TEAM_ACTIONS


@app.post("/team-messages")
async def create_team_message(payload: TeamMessagePayload):
    if not payload.message.strip():
        return {"error": "Message cannot be empty"}

    message = {
        "id": f"msg-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "fromTeam": payload.fromTeam,
        "toTeam": payload.toTeam,
        "channel": payload.channel,
        "priority": payload.priority,
        "message": payload.message.strip(),
        "timestamp": datetime.now(timezone.utc).strftime("%H:%M UTC"),
    }

    TEAM_MESSAGES.insert(0, message)
    if len(TEAM_MESSAGES) > 50:
        TEAM_MESSAGES.pop()

    await broadcast_chat_message(message)
    return message


@app.post("/team-actions")
async def create_team_action(payload: TeamActionPayload):
    if not payload.action.strip():
        return {"error": "Action cannot be empty"}

    action = {
        "id": f"cmd-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "team": payload.team,
        "channel": payload.channel,
        "action": payload.action.strip(),
        "priority": payload.priority,
        "status": payload.status,
        "timestamp": datetime.now(timezone.utc).strftime("%H:%M UTC"),
    }

    TEAM_ACTIONS.insert(0, action)
    if len(TEAM_ACTIONS) > 20:
        TEAM_ACTIONS.pop()

    return action


@app.post("/team-actions/{action_id}/ack")
async def acknowledge_team_action(action_id: str):
    for item in TEAM_ACTIONS:
        if item["id"] == action_id:
            item["status"] = "acknowledged"
            return item
    return {"error": "Action not found"}


@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    CONNECTED_SOCKETS.add(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        CONNECTED_SOCKETS.discard(websocket)


@app.websocket("/ws/chat")
async def chat_websocket(websocket: WebSocket):
    await websocket.accept()
    CHAT_SOCKETS.add(websocket)
    await websocket.send_json({"type": "history", "messages": TEAM_MESSAGES})
    try:
        while True:
            payload = await websocket.receive_json()
            if isinstance(payload, dict) and payload.get("type") == "message":
                item = payload.get("message")
                if isinstance(item, dict):
                    item.setdefault("id", f"msg-{int(datetime.now(timezone.utc).timestamp() * 1000)}")
                    item.setdefault("timestamp", datetime.now(timezone.utc).strftime("%H:%M UTC"))
                    TEAM_MESSAGES.insert(0, item)
                    if len(TEAM_MESSAGES) > 50:
                        TEAM_MESSAGES.pop()
                    await broadcast_chat_message(item)
    except WebSocketDisconnect:
        CHAT_SOCKETS.discard(websocket)
