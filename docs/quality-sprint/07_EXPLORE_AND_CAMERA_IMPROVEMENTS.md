# Explore And Camera Improvements

The valley joystick and WASD/arrows use camera-relative input. A small dead zone, normalized diagonal velocity, exponential acceleration and braking, shortest-angle turning and substeps up to 1/60 s use existing manualStep collision tests. A blocked diagonal can slide along a valid axis. Pointer loss, blur, rotation, overlays and suspension release movement. OrbitControls owns canvas gestures. Existing follow, route, photo, gyro, zoom limits, attraction prompts and checkpoint behavior are retained.

The follow error falls to 10% in 217 ms versus 300 ms for the old coefficient in a 60 Hz synthetic test. That is follow response only. A one-second movement plus braking spans 4.5181–4.5190 units at 15/30/60/120 simulated Hz. Below the simulation cap elapsed movement intentionally slows. No claim of zero sliding, full obstacle coverage or measured touch latency. See 13 for real browser coverage.
