# Interactive Physics & Simulator Lab

Единый агентский skill: физические законы, декларативные модели, переиспользуемые библиотеки, детерминированные вычисления и интерактивные учебные схемы.

## Запуск (Node 22, без npm-зависимостей)

```bash
git clone https://github.com/myahlovvlad/Interactive-physics-add-sumualtor-lab.git
cd Interactive-physics-add-sumualtor-lab/skills/interactive-physics-lab
node scripts/resolve.mjs physics composition sciml
node tests/suite.mjs
node tests/extensions.mjs
node scripts/build-demo.mjs electrothermal.html
```

Откройте electrothermal.html локально. Для агента входная точка — [SKILL.md](skills/interactive-physics-lab/SKILL.md). Сохраняйте относительные каталоги. Установка через внешние skill managers не проверена.

## Архитектура 0.1.0
- Registry: восемь аналитических физических блоков с SI-портами, каталог модулей и зависимостей.
- Runtime: RK4, диффузия 1D, DAG, фиксированный временной шаг с событиями и обратными связями между шагами.
- Scientific ML: constrained regression для кинетики первого порядка, проверка holdout и области применимости.
- Geometry: коробчатые сцены, цилиндрическая сетка и расчёт параметров шестерни.
- Learning: правила перехода между этапами по свидетельствам освоения.
- Build: автономный HTML электротеплового примера.

[Каталог](skills/interactive-physics-lab/references/catalog.md) · [Физика](skills/interactive-physics-lab/references/physics.md) · [Контракты](skills/interactive-physics-lab/references/contracts.md) · [Расширения](skills/interactive-physics-lab/references/extensions.md)

## Приёмка и ограничения
40 проверок функций в JS-изоляте: 29 основных и 11 дополнительных. Основные повторно проверены из опубликованного исходника после снятия ESM-деклараций. Полноценный запуск Node ESM и браузерная визуальная приёмка пока не подтверждены. HTML собран из исходника и проверен на синтетическом DOM; это не реальный браузер. Не реализованы полноценный CAD/CAE, обучение нейросетевых PINN, точная обработка перекрытий, исходный Colorfigures runtime, живой цифровой двойник; проектные контракты приведены отдельно.

## 0.2 — Intelligent orchestration

From the skill directory run `node scripts/plan.mjs init examples/orchestration-context.json` to inspect a structured context, model candidates, missing requirements and next Grill Me question. Run `node tests/orchestration.mjs` for the 16 new checks. See [orchestration](skills/interactive-physics-lab/references/orchestration.md) and [Grill Me](skills/interactive-physics-lab/references/grill-me.md). Deterministic planning and approval gates, not autonomous agent execution. See the module status and limitations; no new physical solvers in this update.

## 0.3 — Scientific Model Compiler + video

From skill directory:
```bash
node tests/compiler.mjs
node scripts/compile.mjs examples/electrothermal.project.json dist
node scripts/render-video.mjs dist
```
Use a new output directory. Node required; FFmpeg SVG decoder, libx264 and ffprobe required for MP4. Outputs: shared dataset, validation, offline HTML, SVG frames, SRT, manifest, optional MP4. [IR example](skills/interactive-physics-lab/examples/electrothermal.project.json) · [Compiler](skills/interactive-physics-lab/references/compiler.md) · [Video](skills/interactive-physics-lab/references/video.md). 22 isolate checks; actual ESM/CLI/MP4/browser execution pending. No trained PINN, full CAE, Remotion/TTS or cinematic renderer. Preview only.

## 0.4 — Hybrid cinematic + narration

```bash
node tests/hybrid.mjs
node scripts/compile-hybrid.mjs examples/electrothermal.hybrid.json dist-preview preview
node scripts/compile-hybrid.mjs examples/electrothermal.hybrid.json dist-voice tts
node scripts/render-hybrid.mjs dist-voice
```
Run from skill directory with fresh dirs. espeak-ng/espeak, FFmpeg and ffprobe required for TTS video; use clips:/path for recorded WAV. [Example](skills/interactive-physics-lab/examples/electrothermal.hybrid.json) · [Instructions](skills/interactive-physics-lab/references/hybrid.md). Preview silent; measured speech lengths determine retiming. 20 isolate checks; actual Node CLI and media pipeline pending. No Remotion, neural voice, photorealistic geometry or release certification.

## 0.5 — Scientific Visual Library + Remotion

```bash
node tests/visual.mjs
node scripts/build-visual.mjs examples/uvvis.visual.json dist-visual
cd remotion
npm install
npm run still -- out/preview.png --props=../dist-visual/remotion-props.json --frame=96
npm run render -- out/scientific.mp4 --props=../dist-visual/remotion-props.json --concurrency=1
```
Run from skill directory. [Visual documentation](skills/interactive-physics-lab/references/scientific-visual.md) · [UV example](skills/interactive-physics-lab/examples/uvvis.visual-preview.html). SVG/HTML uses no npm dependency. Optional Remotion uses the same validated scene tree; inspect licensing at https://www.remotion.dev/license. Synthetic UV data are educational, not measured. 23 isolate tests; no actual Remotion render or real browser acceptance confirmed.
