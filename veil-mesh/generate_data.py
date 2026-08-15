import pandas as pd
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
