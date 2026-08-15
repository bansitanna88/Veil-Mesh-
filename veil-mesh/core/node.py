import asyncio
import sys

from core.crypto import DEMO_KEYRING, MeshCrypto
from core.protocol import MessageCache, create_envelope
from sensors.telemetry import TelemetrySensor
from sensors.vision import VisionSensor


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
        self.crypto = MeshCrypto(DEMO_KEYRING.get(node_id, DEMO_KEYRING["bridge"]), node_id=node_id)
        self.cache = MessageCache()
        self.transport = None

        self.vision = VisionSensor() if role == "vision" else None
        self.telemetry = TelemetrySensor() if role == "telemetry" else None

    async def start(self):
        loop = asyncio.get_running_loop()
        self.transport, _ = await loop.create_datagram_endpoint(
            lambda: MeshDatagramProtocol(self),
            local_addr=(self.host, self.port),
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

            if not self.crypto.verify_envelope(envelope):
                print(f"[{self.node_id}] Dropped {msg_id[:8]}: invalid signature or key_id")
                return

            print(f"[{self.node_id}] Received alert {msg_id[:8]} from {envelope['origin_node']} (TTL: {ttl})")

            if ttl > 1:
                envelope["ttl"] -= 1
                envelope["sender"] = self.node_id
                envelope["key_id"] = self.node_id
                envelope["signature"] = self.crypto._sign_payload(envelope)
                forward_blob = self.crypto.encrypt_payload(envelope)
                await self.broadcast(forward_blob)
            else:
                print(f"[{self.node_id}] Dropped {msg_id[:8]}: TTL expired.")
        except Exception:
            pass

    async def broadcast(self, raw_bytes: bytes):
        for peer_host, peer_port in self.peers:
            if self.transport is not None:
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
                signed = self.crypto.secure_envelope(envelope)
                encrypted_blob = self.crypto.encrypt_payload(signed)
                print(f"[{self.node_id}] Sensed {alert['type']} -> Broadcasting ({len(encrypted_blob)} bytes)")
                await self.broadcast(encrypted_blob)

            await asyncio.sleep(2.5)


if __name__ == "__main__":
    node_id = sys.argv[1]
    port = int(sys.argv[2])
    role = sys.argv[3]
    peers = [("127.0.0.1", int(p)) for p in sys.argv[4].split(",") if p]

    node = MeshNode(node_id, "127.0.0.1", port, peers, role)
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    loop.create_task(node.start())
    loop.run_forever()
