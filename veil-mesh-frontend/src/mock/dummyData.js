export const CURRENT_USER = {
  name: "Capt. Arvind Nair",
  callsign: "COMMANDER-ACTUAL",
  role: "Sector Tactical Coordinator",
  unit: "4th Reconnaissance Detachment",
  email: "a.nair@defense.mesh.local",
  joined: "14 Feb 2024",
  keyFingerprint: "X25519-SHA256: 9A1F-8C87-E2B1-0901-DC8A",
  status: "Active Duty"
};

export const INITIAL_NODES = [
  { id: "node-1", role: "Vision (YOLOv8n)", status: "online", battery: 88, hops: 2, ip: "127.0.0.1:5001", x: 22, y: 30 },
  { id: "node-2", role: "Relay Node", status: "online", battery: 94, hops: 1, ip: "127.0.0.1:5002", x: 45, y: 50 },
  { id: "node-3", role: "Relay Node", status: "online", battery: 67, hops: 2, ip: "127.0.0.1:5003", x: 70, y: 35 },
  { id: "node-4", role: "Telemetry (Isolation Forest)", status: "degraded", battery: 19, hops: 1, ip: "127.0.0.1:5004", x: 60, y: 75 },
  { id: "node-5", role: "Vision Node", status: "offline", battery: 0, hops: 0, ip: "127.0.0.1:5005", x: 85, y: 80 }
];

export const INITIAL_TASKS = [
  { id: "TSK-101", title: "Deploy Node-5 relay on sector ridge", priority: "High", status: "In Progress", due: "14:00 UTC", assignee: "Unit Alfa", progress: 60 },
  { id: "TSK-102", title: "Perform battery swap on degraded Node-4", priority: "High", status: "Pending", due: "15:30 UTC", assignee: "Field Tech 2", progress: 0 },
  { id: "TSK-103", title: "Verify AES-GCM static key expiration across squad", priority: "Medium", status: "Completed", due: "08:00 UTC", assignee: "Crypto Officer", progress: 100 },
  { id: "TSK-104", title: "Export daily node gossip packet log", priority: "Low", status: "Completed", due: "06:00 UTC", assignee: "Auto-system", progress: 100 }
];

export const INITIAL_PROJECTS = [
  { id: "OP-401", name: "Sector 4-B Reconnaissance", description: "Perimeter visual threat monitoring via edge YOLOv8n nodes.", progress: 78, status: "Active", deadline: "18 Aug 2026", nodes: 4 },
  { id: "OP-402", name: "Convoy Route Telemetry Audit", description: "Vibration and thermal anomaly detection on combat transport units.", progress: 42, status: "Active", deadline: "22 Aug 2026", nodes: 3 }
];

export const INITIAL_MESSAGES = [
  { id: "m1", sender: "Unit Alfa (Node-1)", text: "Camera visual clear. Optical sweep active on Sector 4 perimeter.", time: "10:32 UTC", read: true },
  { id: "m2", sender: "Crypto Officer", text: "Rotated pre-shared mesh symmetric key. Bridge listening on port 5000.", time: "10:28 UTC", read: true },
  { id: "m3", sender: "Field Tech 2", text: "Node-4 battery low (19%). Isolation forest still generating telemetry.", time: "10:15 UTC", read: false }
];

export const INITIAL_TEAM_MESSAGES = [
  {
    id: "team-1",
    fromTeam: "Alfa Team",
    toTeam: "Bravo Team",
    channel: "operations",
    priority: "high",
    message: "Hold north ridge and confirm any vehicle movement toward checkpoint three.",
    timestamp: "10:42 UTC"
  },
  {
    id: "team-2",
    fromTeam: "Bravo Team",
    toTeam: "Alfa Team",
    channel: "operations",
    priority: "normal",
    message: "Checkpoint three is clear. We are rerouting patrol to east corridor.",
    timestamp: "10:36 UTC"
  },
  {
    id: "team-3",
    fromTeam: "Logistics",
    toTeam: "All Teams",
    channel: "logistics",
    priority: "normal",
    message: "Resupply convoy has been delayed by weather and will arrive by 12:15 UTC.",
    timestamp: "10:27 UTC"
  }
];
