import subprocess
import time
import sys
import os

def boot_mesh():
    procs = []
     
    workspace_dir = os.path.join(os.getcwd(), "veil-mesh")

   
    p_bridge = subprocess.Popen([sys.executable, "-m", "uvicorn", "bridge.app:app", "--port", "8000", "--log-level", "warning"], cwd=workspace_dir)
    procs.append(p_bridge)
    time.sleep(1.5)


    p_n2 = subprocess.Popen([sys.executable, "-m", "core.node", "node-2", "5002", "relay", "5000"], cwd=workspace_dir)
    procs.append(p_n2)

    p_n3 = subprocess.Popen([sys.executable, "-m", "core.node", "node-3", "5003", "relay", "5002"], cwd=workspace_dir)
    procs.append(p_n3)
    time.sleep(1.0)

   
    p_n1 = subprocess.Popen([sys.executable, "-m", "core.node", "node-1", "5001", "vision", "5003"], cwd=workspace_dir)
    procs.append(p_n1)

    p_n4 = subprocess.Popen([sys.executable, "-m", "core.node", "node-4", "5004", "telemetry", "5002"], cwd=workspace_dir)
    procs.append(p_n4)

    print("\n=======================================================")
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
