import os
import pandas as pd
import numpy as np

from sklearn.ensemble import IsolationForest
import sys
sys.path.append("veil-mesh")

from sensors import telemetry, vision

def test_telemetry_import():
    assert telemetry is not None

def test_vision_import():
    assert vision is not None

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
