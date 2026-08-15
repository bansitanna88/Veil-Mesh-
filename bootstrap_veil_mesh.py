import os

# Define the root folder name
ROOT_DIR = "veil-mesh"

# Dictionary of all files relative to ROOT_DIR
PROJECT_FILES = {
    "requirements.txt": """fastapi>=0.110.0
uvicorn>=0.28.0
websockets>=12.0
cryptography>=42.0.0
ultralytics>=8.1.0
scikit-learn>=1.4.0
numpy>=1.26.0
pandas>=2.2.0
opencv-python-headless>=4.9.0
""",

    "generate_data.py": """import pandas as pd
import numpy as np

def generate_sensor_csv(filename="synthetic_sensors.csv", n_rows=1000):
    np.random.seed(42)
    temp = np.random.normal(75.0, 3.0, n_rows)       # Engine coolant temperature in deg C
    vib = np.random.normal(1.2, 0.1, n_rows)         # Chassis vibration in g
    rpm = np.random.normal(2400.0, 100.0, n_rows)    # Engine RPM

    # Inject deliberate anomalous spikes
    for i in [120, 340, 580, 890]:
        temp[i] += 45.0
        vib[i] += 3.5
        rpm[i] += 1200.0

    df = pd.DataFrame({"temperature": temp, "vibration": vib, "rpm": rpm})
    df.to_csv(filename, index=False)
    print(f"[OK] Generated {filename} with synthetic telemetry and injected anomalies.")

if __name__ == "__main__":
    generate_sensor_csv()
""",

    "core/__init__.py": "",

    "core/crypto.py": """import os
import json
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

# 256-bit pre-shared static symmetric key for demo
DEMO_PSK = b"01234567890123456789012345678901"

class MeshCrypto:
    def __init__(self, key: bytes = DEMO_PSK):
        self.aesgcm = AESGCM(key)

    def encrypt_payload(self, envelope_dict: dict) -> bytes:
        \"\"\"Serializes and encrypts JSON envelope into [12-byte Nonce + Ciphertext].\"\"\"
        nonce = os.urandom(12)
        plaintext = json.dumps(envelope_dict).encode("utf-8")
        ciphertext = self.aesgcm.encrypt(nonce, plaintext, None)
        return nonce + ciphertext

    def decrypt_payload(self, encrypted_blob: bytes) -> dict:
        \"\"\"Extracts nonce and decrypts payload back into a python dictionary.\"\"\"
        if len(encrypted_blob) < 28:
            raise ValueError("Ciphertext payload is corrupted or too short.")
        nonce = encrypted_blob[:12]
        ciphertext = encrypted_blob[12:]
        decrypted_bytes = self.aesgcm.decrypt(nonce, ciphertext, None)
        return json.loads(decrypted_bytes.decode("utf-8"))
""",

    "core/protocol.py": """import time
import uuid

class MessageCache:
    def __init__(self, ttl_seconds: float = 30.0):
        self.ttl_seconds = ttl_seconds
        self.seen_messages = {}

    def is_duplicate(self, msg_id: str) -> bool:
        self._cleanup()
        if msg_id in self.seen_messages:
            return True
        self.seen_messages[msg_id] = time.time()
        return False

    def _cleanup(self):
        now = time.time()
        expired = [k for k, v in self.seen_messages.items() if now - v > self.ttl_seconds]
        for k in expired:
            del self.seen_messages[k]

def create_envelope(origin_node: str, payload: dict, ttl: int = 4) -> dict:
    \"\"\"Wraps alerts into a standard mesh routing envelope.\"\"\"
    return {
        "msg_id": str(uuid.uuid4()),
        "ttl": ttl,
        "origin_node": origin_node,
        "payload": payload,
        "timestamp": time.time()
    }
""",

    "core/node.py": """import asyncio
import sys
from core.crypto import MeshCrypto
from core.protocol import MessageCache, create_envelope
from sensors.vision import VisionSensor
from sensors.telemetry import TelemetrySensor

class MeshDatagramProtocol(asyncio.DatagramProtocol):
    def __init__(self, node):
        self.node = node

    def datagram_received(self, data: bytes, addr):
        asyncio.create_task(self.node.handle_incoming_packet(data, addr))

class MeshNode:
    def __init__(self, node_id: str, host: str, port: int, peers: list, role: str = "relay"):
        self.node_id = node_id
        self.host = host
        self.port = port
        self.peers = peers
        self.role = role
        self.crypto = MeshCrypto()
        self.cache = MessageCache()
        self.transport = None

        # Sensors attached per node role
        self.vision = VisionSensor() if role == "vision" else None
        self.telemetry = TelemetrySensor() if role == "telemetry" else None

    async def start(self):
        loop = asyncio.get_running_loop()
        self.transport, _ = await loop.create_datagram_endpoint(
            lambda: MeshDatagramProtocol(self),
            local_addr=(self.host, self.port)
        )
        print(f"[{self.node_id}] Online at {self.host}:{self.port} (Role: {self.role})")

        if self.role in ["vision", "telemetry"]:
            asyncio.create_task(self.sensor_loop())

    async def handle_incoming_packet(self, data: bytes, addr):
        try:
            envelope = self.crypto.decrypt_payload(data)
            msg_id = envelope["msg_id"]
            ttl = envelope["ttl"]

            if self.cache.is_duplicate(msg_id):
                return

            print(f"[{self.node_id}] Received alert {msg_id[:8]} from {envelope['origin_node']} (TTL: {ttl})")

            # Forward to peers if TTL > 1
            if ttl > 1:
                envelope["ttl"] -= 1
                forward_blob = self.crypto.encrypt_payload(envelope)
                await self.broadcast(forward_blob)
            else:
                print(f"[{self.node_id}] Dropped {msg_id[:8]}: TTL expired.")
        except Exception:
            pass

    async def broadcast(self, raw_bytes: bytes):
        for peer_host, peer_port in self.peers:
            self.transport.sendto(raw_bytes, (peer_host, peer_port))

    async def sensor_loop(self):
        while True:
            alert = None
            if self.vision:
                alert = self.vision.get_next_detection()
            elif self.telemetry:
                alert = self.telemetry.get_next_anomaly()

            if alert:
                envelope = create_envelope(self.node_id, alert)
                encrypted_blob = self.crypto.encrypt_payload(envelope)
                print(f"[{self.node_id}] Sensed {alert['type']} -> Broadcasting ({len(encrypted_blob)} bytes)")
                await self.broadcast(encrypted_blob)

            await asyncio.sleep(2.5)

if __name__ == "__main__":
    node_id = sys.argv[1]
    port = int(sys.argv[2])
    role = sys.argv[3]
    peers = [("127.0.0.1", int(p)) for p in sys.argv[4].split(",") if p]

    node = MeshNode(node_id, "127.0.0.1", port, peers, role)
    loop = asyncio.get_event_loop()
    loop.create_task(node.start())
    loop.run_forever()
""",

    "sensors/__init__.py": "",

    "sensors/vision.py": """import os
import cv2
from ultralytics import YOLO

class VisionSensor:
    def __init__(self, video_path: str = "sample.mp4"):
        self.video_path = video_path
        self.model = YOLO("yolov8n.pt")
        self.cap = None

    def get_next_detection(self):
        if not os.path.exists(self.video_path):
            return None

        if self.cap is None or not self.cap.isOpened():
            self.cap = cv2.VideoCapture(self.video_path)

        ret, frame = self.cap.read()
        if not ret:
            self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
            ret, frame = self.cap.read()
            if not ret:
                return None

        results = self.model(frame, verbose=False)
        for r in results:
            for box in r.boxes:
                cls_id = int(box.cls[0])
                label = self.model.names[cls_id]
                conf = float(box.conf[0])

                if label in ["person", "car", "truck"] and conf > 0.65:
                    return {
                        "type": "threat",
                        "label": label,
                        "confidence": round(conf, 2),
                        "bearing": 220,
                        "source": "optical_cam_1"
                    }
        return None
""",

    "sensors/telemetry.py": """import os
import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest

class TelemetrySensor:
    def __init__(self, csv_path: str = "synthetic_sensors.csv"):
        self.csv_path = csv_path
        self.current_idx = 0
        self.df = None
        self.model = IsolationForest(contamination=0.05, random_state=42)
        self._init_model()

    def _init_model(self):
        if not os.path.exists(self.csv_path):
            return
        self.df = pd.read_csv(self.csv_path)
        feature_cols = ["temperature", "vibration", "rpm"]
        self.model.fit(self.df[feature_cols])

    def get_next_anomaly(self):
        if self.df is None or self.current_idx >= len(self.df):
            self.current_idx = 0
            return None

        row = self.df.iloc[self.current_idx]
        self.current_idx += 1

        features = np.array([[row["temperature"], row["vibration"], row["rpm"]]])
        prediction = self.model.predict(features)[0]

        if prediction == -1:
            return {
                "type": "maintenance",
                "label": "Telemetry Anomaly Detected",
                "confidence": round(float(self.model.decision_function(features)[0]), 2),
                "meta": {
                    "temperature": float(row["temperature"]),
                    "vibration": float(row["vibration"]),
                    "rpm": float(row["rpm"])
                }
            }
        return None
""",

    "bridge/__init__.py": "",

    "bridge/app.py": """import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from core.crypto import MeshCrypto
from core.protocol import MessageCache

app = FastAPI()
crypto = MeshCrypto()
cache = MessageCache()

ALERTS_STORE = []
CONNECTED_SOCKETS = set()

class BridgeDatagramProtocol(asyncio.DatagramProtocol):
    def datagram_received(self, data: bytes, addr):
        try:
            envelope = crypto.decrypt_payload(data)
            msg_id = envelope["msg_id"]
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
            CONNECTED_SOCKETS.remove(ws)

@app.on_event("startup")
async def startup():
    loop = asyncio.get_running_loop()
    await loop.create_datagram_endpoint(
        lambda: BridgeDatagramProtocol(),
        local_addr=("127.0.0.1", 5000)
    )

@app.get("/alerts")
async def get_alerts():
    return ALERTS_STORE

@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    CONNECTED_SOCKETS.add(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        CONNECTED_SOCKETS.remove(websocket)
""",

    "run_mesh.py": """import subprocess
import time
import sys

def boot_mesh():
    procs = []
    
    # 1. Start FastAPI Bridge (port 5000 UDP, port 8000 HTTP/WS)
    p_bridge = subprocess.Popen(["uvicorn", "bridge.app:app", "--port", "8000", "--log-level", "warning"])
    procs.append(p_bridge)
    time.sleep(1.5)

    # 2. Start Mesh Relays
    p_n2 = subprocess.Popen([sys.executable, "-m", "core.node", "node-2", "5002", "relay", "5000"])
    procs.append(p_n2)

    p_n3 = subprocess.Popen([sys.executable, "-m", "core.node", "node-3", "5003", "relay", "5002"])
    procs.append(p_n3)
    time.sleep(1.0)

    # 3. Start Sensor Nodes
    p_n1 = subprocess.Popen([sys.executable, "-m", "core.node", "node-1", "5001", "vision", "5003"])
    procs.append(p_n1)

    p_n4 = subprocess.Popen([sys.executable, "-m", "core.node", "node-4", "5004", "telemetry", "5002"])
    procs.append(p_n4)

    print("\\n=======================================================")
    print("               VEIL-MESH NETWORK ONLINE               ")
    print("=======================================================")
    print("Bridge endpoint available at: http://localhost:8000/alerts")
    print("Bridge WebSocket endpoint:    ws://localhost:8000/ws/alerts")
    print("Press Ctrl+C to terminate all processes.")
    
    try:
        for p in procs:
            p.wait()
    except KeyboardInterrupt:
        for p in procs:
            p.terminate()

if __name__ == "__main__":
    boot_mesh()
"""
}

def generate_folder():
    os.makedirs(ROOT_DIR, exist_ok=True)
    for rel_path, content in PROJECT_FILES.items():
        full_path = os.path.join(ROOT_DIR, rel_path)
        dir_name = os.path.dirname(full_path)
        if dir_name:
            os.makedirs(dir_name, exist_ok=True)
        with open(full_path, "w", encoding="utf-8") as f:
            f.write(content) 
            
        print(f"Created -> {full_path}")

if __name__ == "__main__":
    generate_folder()
    print(f"\n[SUCCESS] The '{ROOT_DIR}' folder and all files have been created.")