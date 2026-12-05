# Machinery Lab — Rotary bottle filling machine

Interactive educational digital twin of a six-bottle filling machine. The browser UI provides individual 3D components, manual assembly, electrical wiring and an interlocked process simulation.

## Run
Serve this directory with a static HTTP server:
```sh
python -m http.server 8000
```
Open http://localhost:8000. Internet access is required for the pinned Three.js dependency. The app can also be deployed as a static website, with no build step.

## Scope
This is a schematic geometry and deterministic process simulator, not a CFD solver, circuit solver, microcontroller emulator, or validated engineering model. Dimensions and nominal flow are design assumptions. Electrical connections are checked against the included reference topology, not simulated electrically. The capping head represents a simplified actuator, not a validated screw-capping mechanism. Never use the educational wiring as a safety-certified machine circuit.
