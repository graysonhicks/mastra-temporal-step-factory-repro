# Mastra Temporal Factory Step Repro

Minimal reproduction for `@mastra/temporal@0.1.13`.

`MastraPlugin.prebuild()` registers Temporal activities for top-level direct `createStep()` calls, but misses steps created inside a factory function. The workflow compiles, but the generated worker activities are empty for the factory-created step.

## Run

```bash
npm install
npm run repro
```

No Temporal server is required. The script only calls `MastraPlugin.prebuild()` and inspects the generated `node_modules/.mastra/activity-bindings.json`.

## Expected output on the failing version

```text
factory-created step
  activity-bindings.json: []
  WorkerOptions.activities keys: []

top-level createStep
  activity-bindings.json: [{"exportName":"echoStep","stepId":"echo"}]
  WorkerOptions.activities keys: ["echo"]

BUG REPRODUCED: factory-created step registered zero Temporal activities.
```

`npm run repro` exits with status `1` when the bug is reproduced so it is visible in CI.

## Files

- `src/factory-workflow.ts`: the failing case, where `createStep()` is called inside `makeEchoStep()`.
- `src/top-level-workflow.ts`: the working comparison, where the same step is declared directly at module top level.
- `scripts/repro.ts`: runs `MastraPlugin.prebuild()` for both entries and prints the generated activity bindings.

