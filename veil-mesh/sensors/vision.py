
import os
import cv2
from ultralytics import YOLO
import sys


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
