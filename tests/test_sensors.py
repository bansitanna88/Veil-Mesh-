import sys
sys.path.append("veil-mesh")

from sensors import telemetry, vision

def test_telemetry_import():
    assert telemetry is not None

def test_vision_import():
    assert vision is not None
