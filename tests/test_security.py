from core.crypto import MeshCrypto, build_demo_keyring



def test_signed_envelope_round_trip_and_verification():
    keyring = build_demo_keyring()
    sender_crypto = MeshCrypto(keyring["node-1"], "node-1")
    bridge_crypto = MeshCrypto(keyring["bridge"], "bridge")

    envelope = {
        "msg_id": "msg-123",
        "ttl": 3,
        "origin_node": "node-1",
        "sender": "node-1",
        "payload": {"type": "threat", "label": "person", "confidence": 0.87},
        "timestamp": 1690000000.0,
    }

    signed = sender_crypto.secure_envelope(envelope)

    assert signed["signature"]
    assert signed["key_id"] == "node-1"
    assert sender_crypto.verify_envelope(signed)
    assert bridge_crypto.verify_envelope(signed)

    tampered = dict(signed)
    tampered["payload"] = {"type": "threat", "label": "vehicle"}
    assert not bridge_crypto.verify_envelope(tampered)
