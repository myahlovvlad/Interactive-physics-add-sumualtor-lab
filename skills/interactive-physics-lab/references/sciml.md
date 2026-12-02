# Physics-informed machine learning

Choose analytical first, then numerical baseline, reduced-order model, constrained regression, then neural surrogate/PINN only when benchmarked benefit exists. Implemented: fitDecay fits log(c/c0)=-kt with k>=0 by constrained least squares; predictions follow dc/dt=-kc exactly, nonnegative c, monotonic decay. This is physics-constrained parameter identification, NOT a trained neural PINN. Holdout validation checks max relative concentration error; caller must supply truly independent holdout data. Reject extrapolation outside [0,tMax] and invalid observations. No model promoted without holdout, domain, baseline error and provenance.

Future model card: dataset hash/split/seed, equation and BC/IC, normalization, architecture/weights hash, optimizer, residual norm, invariant checks, independent errors and uncertainty/OOD rule, fallback to baseline, measured inference speed. PINN loss includes data + differential residual + IC/BC; soft penalties alone do not guarantee conservation. Use hard constraints or explicit correction where justified; do not silently clip nonphysical outputs. Prefer ROM or interpolation when cheaper.

References: Karniadakis et al., Physics-informed machine learning (2021), https://doi.org/10.1038/s42254-021-00314-5 ; Raissi et al. (2019), https://doi.org/10.1016/j.jcp.2018.10.045 .
