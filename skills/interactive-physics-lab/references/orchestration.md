# Orchestration 0.2 — control plane

The agent performs semantic interpretation of natural language. The deterministic analyzer validates a structured Context IR; it is not an NLP classifier. Explicitly distinguish user facts, assumptions and missing requirements. Never treat assumptions as approved. Context values are nonempty strings, not validated engineering specifications. Quantitative tasks require capability tags (see registry/orchestration.json); the selector returns candidate model IDs and resolves library paths with existing resolveModules. Verify equations, units, applicability and accuracy independently. Unknown capabilities block release; REVERSE and DIGITAL_TWIN are design-only and block progression. Partial modules do not imply the whole mode is implemented.

Modes: ILLUSTRATION, MECHANISM, SIMULATION, MULTIPHYSICS, LAB, EDUCATION, REVERSE, DIGITAL_TWIN, SCIML, HYBRID (explicit submodes). Interaction auto or grill-me, independent of modeling mode. /model, /prototype, /audit and /resume are agent workflow commands, not standalone executable tools.

Stages: requirements -> model -> implementation -> verification -> release. Each transition requires explicit approval plus artifact reference and note; the controller records evidence pointers but does not verify artifact contents, execute agents, or independently certify results. The agent must inspect the actual artifact and tests before requesting approval. Frozen requirements may only change through a new versioned session with linked predecessor (manual workflow, not implemented). Persist the session object in project storage; no hidden memory or automatic writes.

CLI from skill directory:
- node scripts/plan.mjs init examples/orchestration-context.json : validate context and print session + plan.
- node scripts/plan.mjs plan session.json : inspect existing session (save only the session field from CLI output).
- node scripts/plan.mjs answer session.json answer.json : record explicitly confirmed interview answer; produces new session.
- node scripts/plan.mjs approve session.json evidence.json : request next stage with approved artifact record.
Do not overwrite prior session snapshots until review; save resulting session as a new revision. No runtime dependency downloads, tool invocation or code generation performed by the planner.

Traceability: structured context -> missing-field checks; candidate selection -> unknown capability test; interview -> confirmation and immutable history tests; stage gates -> approval tests; replay -> deterministic plan test. Scientific validation remains separate.
