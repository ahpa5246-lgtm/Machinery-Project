# Flowform — Rotary filling lab

An educational simulator for sizing a single-nozzle rotary filling line. Change the container, batch size, target throughput, pump flow and indexing time. The workbench estimates throughput, table-drive torque and speed, and lets you watch the resulting index-and-fill cycle in 3D.

## Run locally

```sh
python -m http.server 8000
```

Open http://localhost:8000. No build step is required. The 3D view needs WebGL and internet access for its pinned Three.js module.

## Try it

1. Start with the 500 mL water bottle preset. Change the **Target · bottles/min** or **Pump flow · mL/s** and compare the target with the ideal throughput shown in **Performance**.
2. Expand **Show calculations** to see the assumptions behind the estimates. The sizing example models each cycle as indexing time plus filling time; it does not include downtime or changeovers.
3. Choose **Run cycle** to watch the table advance and the valve open only during filling. **Emergency stop** and **Reset stop** demonstrate a software latch, not a physical safety system.
4. Use the header language switch for the workbench, or **Play presentation** and its separate language selector for the English or Arabic walkthrough.

## What is verified by which code?

- The current workbench renders from `index.html`; its cycle timing and 3D bottle levels come from the inline `getCycleState` and `getBottleState` functions.
- `node test.mjs` checks the separate `process.mjs` module kept from the earlier [Machinery Lab version](https://github.com/ahpa5246-lgtm/Machinery-Project/blob/6976c9e77d9ea8d83ffddc138deddff9c83bbdb7/README.md). Those checks do **not** verify the current browser workbench, its narration or its 3D rendering.
- The results are illustrative sizing estimates, not a validated machine design. Verify real flow, friction, guarding, and the motor’s torque–speed curve before fabrication.
