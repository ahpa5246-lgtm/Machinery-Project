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

## Using the lab
1. Choose Assembly (تركيب), then Disassemble all (تفكيك الكل). Select any component and drag it in the horizontal plane toward its highlighted reference location. Alternatively use the attach/detach controls.
2. Select Wiring (توصيل). Click two terminal markers or select endpoints from the lists. Incorrect or missing reference wires block starting. The reference diagram and automatic wiring option are available.
3. Install all essential parts, check the bottle presence options, and configure the target volume, initial reservoir volume, and nominal flow.
4. START begins the indexed process; STOP pauses it; E-STOP latches the process until RESET. RESET clears the simulated filled volumes and restores the configured tank volume.
5. The filling station, weight check and simplified capping station process six bottles across eight indexed positions.

## Checks
Run `node test.mjs` to execute deterministic process regression tests (normal cycle, missing bottle, empty tank, configurable target, water conservation, indexing angle).
The 3D scene and pointer controls require an actual WebGL browser for acceptance testing. No physical collision engine, CAD fit tolerances, measured pump curve, real electrical circuit behavior or Arduino binary execution is included. The load cell is a schematic station; a real weighing station would require isolating the bottle from the platter. The reference wiring abstracts supporting components such as protection devices, switches, resistors, and power distribution; the E-stop is a software latch only and not a safety circuit.
