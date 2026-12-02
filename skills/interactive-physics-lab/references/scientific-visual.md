# Scientific Visual Library 0.5
Visual IR v1: 1280x720, title, array of typed nodes with tag, attrs, children. Primitives: group, rectangle, line, circle, polyline, polygon, text. No executable code, arbitrary SVG, event attributes, external URLs or arbitrary paints. SVG and React adapters use identical normalized attributes and tree order. Same scene produces native SVG DOM via React (not an SVG screenshot). Determinism refers to node/coordinate equality, not pixel-exact fonts across platforms.
Components: chartVisual (axes, units, tick grid, selected point; constant curve supported), readoutVisual, equationVisual (plain text, not TeX layout), equipmentVisual (existing projected boxes), opticalVisual (schematic light path with illustrative colors, visible wavelengths only), compileEquipmentVisual (existing hybrid project + validated dataset + frame state), uvDataset (existing Beer-Lambert block; no independent formula), uvVisual. UV example coefficients are synthetic, not experimental spectrum, not calibrated instrument output. Geometry is schematic, not a full optical ray tracer.
Build: node scripts/build-visual.mjs examples/uvvis.visual.json dist-visual
or: node scripts/build-visual.mjs examples/electrothermal.hybrid.json dist-thermal
Optional third argument is a measured narration build directory from compile-hybrid.mjs for the exact same project; verifies source SHA and PCM duration with ffprobe. Exports offline HTML with discrete sample slider, dataset, Visual IR bundle, Remotion props, three SVG stills, manifest. HTML is a visual preview, not the full hybrid lab UI. The existing hybrid compiler remains unchanged.
## Remotion adapter (optional)
Pinned Remotion 4.0.548 + CLI, React 18.3.1. Install dependencies in remotion/ via npm install; commit a generated lockfile after verifying. Review https://www.remotion.dev/license before commercial usage. Adapter uses Composition, useCurrentFrame, calculateMetadata, Html5Audio and staticFile; see https://www.remotion.dev/docs/composition and https://www.remotion.dev/docs/passing-props . Copy narration.wav (if present) into remotion/public/ before rendering. Use one concurrent render worker on low-RAM hardware.
From skill root:
node tests/visual.mjs
node scripts/build-visual.mjs examples/uvvis.visual.json dist-visual
cd remotion
npm install
npm run still -- out/preview.png --props=../dist-visual/remotion-props.json --frame=96
npm run render -- out/scientific.mp4 --props=../dist-visual/remotion-props.json --concurrency=1
No Remotion install/build/actual render verified in current environment. Check real stills, text clipping, fonts, video frame count, frame rate, audio sync and scientific claims. FFmpeg/SVG path remains available independently. For narrated thermal example, copy ../dist-thermal/narration.wav to public/narration.wav (only if built with audio); use corresponding props. No automatic audio synthesis in visual compiler.
For Stepik/ebooks: publish validated HTML on a static host; link to it and to rendered video, use SVG stills and data as separate resources. No automatic Stepik publication or ebook compilation.

## Calibration example
`node scripts/build-visual.mjs examples/uvvis.calibration.json dist-calibration` uses the same registered Beer-Lambert law for a fixed wavelength and concentration series; theoretical values only, no experimental fit. Compact equipment readouts support up to six outputs without rectangular overlap. 29 isolated function checks include deep structural parity and calibration tests.
