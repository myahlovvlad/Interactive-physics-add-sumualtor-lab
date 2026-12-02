# Extension architecture and implementation status

These are interfaces/design requirements, not implemented engines.
- Kinematics: joints, constraints, degrees of freedom, drive graph, residuals, events. External gear sign is negative; blocked output has multiple possible outcomes depending on torque, protection and strength.
- Multiphysics: typed effort/flow ports, conservation, explicit/implicit coupling, time-scale analysis. No arbitrary per-frame coupling. PDE fields need mesh, IC/BC, discretization, residual and mesh/time convergence; material data must be sourced.
- Multiscale: separate models for macro/meso/micro/molecular/quantum with mapping, effective parameters and uncertainty; zoom does not compute atomistic states. No fabricated orbital or MD. Provide validated datasets or external solvers.
- CAD/CAE: adapters for STEP/glTF/VTK, FMI Model Exchange/Co-Simulation, OpenModelica, COMSOL, OpenFOAM. FMI specification https://fmi-standard.org/docs/3.0.2/ . Dependencies must be licensed, versioned and installed explicitly; no integration currently shipped. Do not copy proprietary COMSOL algorithms or claim exhaustive coverage.
- Reconstruction from photos/video: calibration, scale evidence, uncertainty, manual review; no implied reverse-engineered dimensions.
- Digital twin: authenticated read-only timestamped telemetry, unit mapping, stale-data checks, asset identity; offline replay first. Simulated and measured data distinct. No predictive maintenance or control without validation.
- Systems engineering: requirements, architecture, traceability, FMEA, tests. Generative design: bounded objective, constraints, reproducible optimizer, verified candidates. Collaboration: versioned scenes, conflict resolution, permissions. Sustainability: explicit lifecycle boundaries and sourced factors. History: cited case studies. Accessible immersion: contextual controls, explicit exit/help, no biometric inference. All pending.
