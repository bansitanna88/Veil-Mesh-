import hashlib
import hmac
import json
import os
from typing import Dict

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def _derive_key(secret: str) -> bytes:
    return hashlib.sha256(secret.encode("utf-8")).digest()


def build_demo_keyring() -> Dict[str, bytes]:
    return {
        "bridge": _derive_key("veil-mesh-bridge-demo-secret"),
        "node-1": _derive_key("veil-mesh-node-1-demo-secret"),
        "node-2": _derive_key("veil-mesh-node-2-demo-secret"),
        "node-3": _derive_key("veil-mesh-node-3-demo-secret"),
        "node-4": _derive_key("veil-mesh-node-4-demo-secret"),
    }


DEMO_KEYRING = build_demo_keyring()


def canonical_json_bytes(data: dict) -> bytes:
    return json.dumps(data, separators=(",", ":"), sort_keys=True).encode("utf-8")


class MeshCrypto:
    def __init__(self, key: bytes | None = None, node_id: str = "bridge"):
        self.node_id = node_id
        self.key = key if key is not None else DEMO_KEYRING.get(node_id, DEMO_KEYRING["bridge"])
        self.aesgcm = AESGCM(self.key)

    def _sign_payload(self, envelope: dict) -> str:
        payload = {k: v for k, v in envelope.items() if k not in {"signature", "key_id"}}
        sig = hmac.new(self.key, canonical_json_bytes(payload), hashlib.sha256)
        return sig.hexdigest()

    def secure_envelope(self, envelope: dict) -> dict:
        signed = dict(envelope)
        signed["sender"] = signed.get("sender", self.node_id)
        signed["key_id"] = self.node_id
        signed["signature"] = self._sign_payload(signed)
        return signed

    def verify_envelope(self, envelope: dict) -> bool:
        if not isinstance(envelope, dict):
            return False

        key_id = envelope.get("key_id")
        signature = envelope.get("signature")
        if not key_id or not signature:
            return False

        key = DEMO_KEYRING.get(key_id)
        if key is None:
            return False

        unsigned = {k: v for k, v in envelope.items() if k not in {"signature", "key_id"}}
        expected_sig = hmac.new(key, canonical_json_bytes(unsigned), hashlib.sha256).hexdigest()
        return hmac.compare_digest(signature, expected_sig)

    def encrypt_payload(self, envelope_dict: dict) -> bytes:
        """Serializes and encrypts JSON envelope into [12-byte nonce + ciphertext]."""
        nonce = os.urandom(12)
        plaintext = canonical_json_bytes(envelope_dict)
        ciphertext = self.aesgcm.encrypt(nonce, plaintext, None)
        return nonce + ciphertext

    def decrypt_payload(self, encrypted_blob: bytes) -> dict:
        """Extracts nonce and decrypts payload back into a python dictionary."""
        if len(encrypted_blob) < 28:
            raise ValueError("Ciphertext payload is corrupted or too short.")
        nonce = encrypted_blob[:12]
        ciphertext = encrypted_blob[12:]
        decrypted_bytes = self.aesgcm.decrypt(nonce, ciphertext, None)
        return json.loads(decrypted_bytes.decode("utf-8"))
