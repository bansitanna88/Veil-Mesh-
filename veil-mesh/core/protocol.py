import time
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
    """Wraps alerts into a standard mesh routing envelope."""
    return {
        "msg_id": str(uuid.uuid4()),
        "ttl": ttl,
        "origin_node": origin_node,
        "payload": payload,
        "timestamp": time.time()
    }
