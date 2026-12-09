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


## CAD and firmware update
The app imports nine STL asset types at a pinned commit of the community [FreeCAD-library](https://github.com/FreeCAD/FreeCAD-library/tree/abe9eaf5243196137c68b25dda740b30dae6a423), licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Each loaded asset links to its source file and shows the corresponding commit contributor; the browser rotates/scales the meshes to fit the educational layout. CAD assets are loaded from GitHub at runtime; if loading fails, the UI identifies the fallback as schematic. The bottle is a generic plastic bottle, not a certified 500 mL CAD model. Custom structure, pump, valve, driver and other unmatched parts remain schematic. Wire tubes have functional endpoint names and approximate cable routes, not vendor-accurate terminal coordinates or a collision-checked harness.
 
The Arduino IDE panel interprets a deliberately restricted C++-like subset, not arbitrary C++ or AVR machine code. Supported operations: setup/loop, literal pinMode/digitalWrite, delay/delayMicroseconds, bounded for loops, digitalRead HIGH/LOW conditions, Serial.println strings, and the example's Servo capServo attach/write calls. STEP rising edges advance the 200-step motor through the 16:40 pulley ratio; the pump and valve must both be enabled to fill, and moving while either is enabled faults. Sensor and weighing behavior are idealized. The included example was tested in a JS execution harness: all six bottles reach 500 mL, all pass the inspection and capping model, and 2,000 mL remains from 5,000 mL. The sketch loops continuously until stopped; adjust delay for the configured nominal pump rate. No general Arduino library support, actual electronics solver, CFD, or certified safety system is implied.


## Engineering calculator
The **الحسابات الهندسية** tab provides editable presets for 330 mL and tall 500 mL cans, paper tea cups, ceramic/glass tea cups, and custom containers. It supports both:
- Rotary indexing tables: container pitch, minimum table diameter, index angle, motor pulses per index, estimated acceleration torque, and motor speed.
- Linear conveyors: belt pitch, pulses per container, pull force, motor torque, and motor speed.

The open-belt estimate uses the two-pulley center distance and pulley diameters. Motor sizing is a first-pass estimate using the entered load, friction/resistance, acceleration, pulley ratio, drive efficiency, and safety factor. Preset container dimensions are illustrative; measure the actual container and machine before selecting hardware. The result is not a certified mechanical design, and the motor must be checked against its torque-speed curve and rated phase current.

Run `node test.mjs` locally to run both the process-simulation regression checks and the mechanical calculator checks.
