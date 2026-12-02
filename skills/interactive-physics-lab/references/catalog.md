# Selective reference catalog

| Task | Load | Reuse |
|---|---|---|
| Analytical models, transport, chemistry, optics | physics.md, registry/models.json | runtime/models.mjs |
| Integration and model coupling | contracts.md | numeric.mjs, graph.mjs |
| Isometric drawings, assembly, x-ray | visual.md | scene.mjs (box mesh MVP) |
| Learning, experiments, accessibility | education.md | learning.mjs |
| Physics-informed regression, PINN, ROM | sciml.md | sciml.mjs (constrained decay fit) |
| Multiscale, CAD/CAE, twins, collaboration | extensions.md | design contracts only |

Use a local immutable version of each selected source. For external libraries record package/version, license, integrity hash and compatibility tests; adapters are opt-in and no remote code is fetched implicitly. A reference is knowledge, not an executable dependency.

Machine-readable catalog: ../registry/catalog.json. Run `node scripts/resolve.mjs visual sciml` from the skill directory; it expands dependencies, deduplicates paths, verifies file existence. The resolver uses local allowlisted paths only.

For planning and interviews: `node scripts/resolve.mjs orchestration`; use registry/orchestration.json and references/orchestration.md. Context-based selection is exposed separately by scripts/plan.mjs.

Full product: `node scripts/resolve.mjs compiler`; video: `node scripts/resolve.mjs video`.

Hybrid cinematic narrated product: `node scripts/resolve.mjs hybrid`. Read hybrid.md. Reuses compiler, video and physical libraries.

Scientific graphics and Remotion: `node scripts/resolve.mjs scientific-visual`. Read scientific-visual.md; standalone SVG needs no npm dependencies.
