# Interactive Physics & Simulator Lab

Единый агентский skill: декларативные физические модели, реестр переиспользуемых вычислительных блоков, граф типизированных связей, SVG-схемы и учебный слой. Начальный релиз 0.1.0. Не является CAE-пакетом или валидированным цифровым двойником.

## Quick start

```bash
git clone https://github.com/myahlovvlad/Interactive-physics-add-sumualtor-lab.git
cd Interactive-physics-add-sumualtor-lab/skills/interactive-physics-lab
node tests/suite.mjs
node scripts/build-demo.mjs electrothermal.html
```

Open electrothermal.html locally. Node 22 recommended; no npm dependencies. For agent integration point the agent to [SKILL.md](skills/interactive-physics-lab/SKILL.md) and preserve its relative directory structure. Installation via external skill managers is not verified.

## Implemented
Eight registered analytic blocks, RK4, conservative explicit 1D diffusion, physics-constrained decay calibration, unit-checked acyclic coupling, simple box projection and scene checks, educational evidence progression, autonomous demo builder. See [catalog](skills/interactive-physics-lab/references/catalog.md) and [extensions](skills/interactive-physics-lab/references/extensions.md).

## Acceptance
29 in-isolate checks of the function definitions before module serialization; see tests/acceptance.json. Node import/build and actual browser acceptance are separate and not yet demonstrated at publication. No exact occlusion, full CAD/CAE, trained PINN, live twin or full original Colorfigures engine migration. 
