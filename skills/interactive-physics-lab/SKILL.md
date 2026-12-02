---
name: interactive-physics-lab
description: Design and verify reusable interactive physics, chemistry, engineering and laboratory simulations, scientific illustrations, equipment cutaways, experiments and educational models. Use when asked for Colorfigures, virtual labs, digital models, physical laws, interactive diagrams or physics-informed reduced models.
---

# Interactive Physics Lab

Act as a scientific model architect, not a generator of ad hoc animation code. Default to offline, deterministic, SI-based calculations. Read only the references required by the task.

## Context and orchestration
Read [orchestration](references/orchestration.md) first for new projects. Interpret user intent into structured Context IR; choose modeling mode separately from interaction mode. Use `node scripts/plan.mjs init examples/orchestration-context.json` as an example, then pass the real context. Read [Grill Me](references/grill-me.md) for `/grill-me` or a high-impact unresolved decision. Use `/auto` for sufficiently specified work, `/model` for model design, `/prototype` for implementation, `/audit` for evidence review, `/resume` for an existing session. All commands are agent workflows; only the documented CLI actions are executable. Resolve selected modules and candidates before writing code; unknown or design-only capabilities block progression. Do not treat accepted text as validated physical parameters.

## Scientific Model Compiler
For full products read [compiler](references/compiler.md); use `examples/electrothermal.project.json` as the contract and resolve `compiler` or `video` modules. Keep nine IRs in a versioned Project IR. Run `node scripts/compile.mjs project.json dist` and inspect validation. For video read [video](references/video.md), then `node scripts/render-video.mjs dist` with verified FFmpeg/ffprobe. Share computed results; never duplicate physics formulas in rendering. Outputs remain previews until independent acceptance.

## Hybrid cinematic narration profile
For hybrid + cinematic + analytical + narration + grill, read [hybrid](references/hybrid.md) and resolve `hybrid`. Use `examples/electrothermal.hybrid.json` as the contract. Preserve selected profile, interview only unresolved requirements. Run `node scripts/compile-hybrid.mjs project.json new-dir preview|tts|clips:/path` and `node scripts/render-hybrid.mjs new-dir` only after measured audio. Do not claim baseline TTS is studio quality. Run `node tests/hybrid.mjs`.

## Scientific Visual Library
For reusable scientific graphics and Remotion output, resolve `scientific-visual` and read [scientific visual](references/scientific-visual.md). Use typed Visual IR and shared adapters, not duplicated physics formulas or raw SVG. Reuse chart, readout, equation, equipment and optical primitives. Run `node tests/visual.mjs` and `node scripts/build-visual.mjs examples/uvvis.visual.json dist-visual`. For full hybrid products use original hybrid project and optional measured audio build. Remotion is optional; verify actual installation, still and render before claiming success. Do not infer real spectra from synthetic coefficients.

## Route
1. Read [catalog](references/catalog.md). Run `node scripts/resolve.mjs physics composition` (replace arguments with needed modules) to get exact references and libraries, including dependencies. Define phenomenon, learning objective, observable, units, input ranges, fidelity and acceptance tolerances.
2. For calculations, inspect [registry](registry/models.json) and the corresponding section of [physics](references/physics.md). Reuse versioned runtime blocks. Never duplicate formulas in rendering code.
3. For composition, read [contracts](references/contracts.md). Write Model IR JSON, typed links, initial/boundary conditions, provenance and validity domain. Use runGraph for feed-forward dependencies; cycles need an explicit coupled solver; for previous-step feedback and fixed-tick events use `runTimeline`.
4. For geometry and visualization read [visual](references/visual.md); use Scene IR and reusable geometry primitives. Never treat static parent order as visibility order.
5. For learning and experiments read [education](references/education.md). Require prediction, manipulation, measurement, explanation and transfer evidence; no click-count mastery.
6. For data-driven acceleration read [sciml](references/sciml.md). Start with analytical/ODE baseline. Fit only necessary parameters; validate on independent data, reject extrapolation, record training and model versions.
7. For external tools, multiscale, digital twins and extended features read [extensions](references/extensions.md). Do not claim an adapter or solver exists just because a reference lists it.
8. Run `node tests/suite.mjs` and `node tests/extensions.mjs` and `node tests/orchestration.mjs` and `node tests/compiler.mjs` and verify every new model against analytical/reference data, boundary cases, invariants, step refinement and deterministic replay. Generate an offline HTML via node scripts/build-demo.mjs for the sample. Perform visual, mobile and keyboard tests before release. Report actual evidence and blockers.

## Non-negotiable rules
- Physics state is independent of frames, device speed, camera and UI; fixed simulation clock, explicit event order.
- Model IDs pin major versions; no arbitrary code evaluation or runtime network calls from declarative input.
- No silent defaults for missing physical values; no fabricated CFD, stress, spectra, failure or wear. Label schematic or approximate outputs.
- Keep sources, assumptions, units, tolerance, domain and implementation status with every model; never equate educational verification with real equipment validation.
- Add new reusable blocks with tests rather than bloating this file. Separate model, renderer, pedagogical script, external adapter and artifact.
