# VEIL-MESH — Secure Sensor Mesh Command Console

VEIL-MESH is a compact end-to-end prototype for secure sensor alert propagation across a lightweight UDP mesh to a central operator console. It combines encrypted node communication, anomaly-triggered alerting, and a mission-control dashboard for monitoring distributed sensor events.

This repository contains a Python backend for the mesh nodes, bridge, and message validation, plus a Vite + React operator console. The project is designed to be understandable in a demo and defensible as a realistic prototype rather than a finished production deployment.

---

## Quick overview
- Edge sensors: `sensors/vision.py` (YOLOv8n) and `sensors/telemetry.py` (Isolation Forest)
- Mesh routing, deduplication, and TTL logic: `core/protocol.py` and `core/node.py`
- Secure messaging and verification: `core/crypto.py` with per-node keyring and signed envelopes
- Bridge and real-time data streaming: `bridge/app.py`
- Frontend command console: `veil-mesh-frontend/`

Ports used (defaults):
- UDP bridge listener: `5000`
- Mesh relay/node sockets: `5001` - `5004`
- FastAPI bridge server: `8000`
- Frontend dev server: `5173`

---

## What this project is
This project models a distributed edge-monitoring ecosystem for a tactical or industrial operations environment. Sensors generate events, relay nodes forward encrypted messages across a mesh, the bridge validates them, and the operations dashboard surfaces alerts, team communications, and command actions in real time.

Example flow:
- a vision sensor detects a person or vehicle
- a telemetry node flags abnormal vibration or engine behavior
- encrypted alerts move through the mesh
- the bridge validates signatures and decrypts trusted messages
- the frontend dashboard shows a live alert feed and action queue

---

## Security model improvement
This version is intentionally stronger than a pure demo key implementation:
- each node has a unique key id
- every encrypted alert carries a sender id and signature
- bridge-side verification rejects malformed or tampered messages
- this is still a demonstration system, not a full production security architecture

Important note: this is not a complete cybersecurity system. It is a better demo foundation for a realistic system than an unverified static shared-key solution.

---

## Setup and run (Windows PowerShell)
From the repository root:

1. Create and activate a virtual environment:

```powershell
cd D:\veil-mesh
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
```

2. Install backend dependencies:

```powershell
python -m pip install -r veil-mesh\requirements.txt
```

3. Generate synthetic telemetry data if needed:

```powershell
.\.venv\Scripts\python.exe veil-mesh\generate_data.py
```

4. Start the mesh and bridge:

```powershell
cd D:\veil-mesh
.\.venv\Scripts\Activate.ps1
python veil-mesh\run_mesh.py
```

The bridge service then exposes:
- `http://localhost:8000/alerts`
- `ws://localhost:8000/ws/alerts`
- `http://localhost:8000/team-messages`
- `http://localhost:8000/team-actions`

5. Start the frontend in a second terminal:

```powershell
cd D:\veil-mesh\veil-mesh-frontend
npm install
npm run dev -- --host 0.0.0.0
```

Open the UI at: http://localhost:5173

---

## Architecture summary
1. Sensors emit alert payloads from vision or telemetry sources.
2. Nodes wrap events in an envelope with message id, TTL, sender metadata, and signature.
3. Encrypted payloads are sent through a UDP mesh for forwarding.
4. Each relay verifies payload integrity before forwarding.
5. The bridge decrypts and validates incoming traffic, keeps recent alerts, and broadcasts updates to connected dashboards.
6. The operator console visualizes active incidents, network stability, and team commands in real time.

---

## Files of interest
- `veil-mesh/core/crypto.py` — encryption, node keyring, envelope signing, verification
- `veil-mesh/core/protocol.py` — envelope format, dedup cache, TTL
- `veil-mesh/core/node.py` — mesh node logic, forwarding, signature validation
- `veil-mesh/bridge/app.py` — bridge server, UDP listener, WebSocket streaming, action APIs
- `veil-mesh/sensors/vision.py` — YOLOv8 detection flow
- `veil-mesh/sensors/telemetry.py` — anomaly scoring based on synthetic device data
- `veil-mesh/run_mesh.py` — demo orchestrator for the mesh and bridge
- `veil-mesh-frontend/` — operator console frontend

---

## Validation and demo notes
The project has been checked for the following:
- Vite frontend build succeeds with `npm run build`
- FastAPI endpoints respond with HTTP 200 from the backend route when started from the backend root

This is stronger evidence than a static mockup, but still not a full operational deployment.

---

## Realistic limitations
This is still a prototype and should be represented honestly:
- the mesh is local and not yet a hardened field network
- the security model still assumes a trusted demo keyring and not a full PKI or certificate management layer
- the AI is a trigger engine, not a full cyber-physical decision layer
- real-world deployment would need identity, authorization, node attestation, observability, and policy enforcement

---

## UI notes
The frontend intentionally emphasizes a command-and-control style to make the system understandable in a hackathon setting. It includes a dashboard, operator auth flow, communication panel, and task/action queue.

This is meant to support the product story, not distract from it.

---

## Strongest product framing
This project is best positioned as a prototype for secure distributed sensor command and control in constrained environments, such as:
- tactical monitoring
- remote industrial facilities
- disaster-response networks
- critical infrastructure perimeter monitoring

That framing is more defensible than simply calling it “a cool mesh demo.”

---

If you want, I can also generate a sharper 90-second pitch script and a final four-slide judge deck for this version. 
