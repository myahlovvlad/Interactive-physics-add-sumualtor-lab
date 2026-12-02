# Model registry: assumptions and equations

All inputs SI, absolute temperature in kelvin. These are educational idealizations, not manufacturer-specific models. Model ports and exact identifiers: ../registry/models.json.

## Thermal
thermal.lumped@1: C dT/dt = P - G(T-Ta), exact constant-input step; well-mixed lumped heat capacity, constant properties, nonnegative P, G. G=0: linear heating. No spatial fields or phase transitions.

## Chemical
chemical.batch@1: dc/dt=-kc. chemical.cstr@1: dc/dt=(Q/V)(cin-c)-kc, exact constant-input step, fixed V, ideal mixing, first-order irreversible consumption, constant k. No reaction heat, variable density, or species stoichiometry coupling.

## Mechanical
mechanical.gear@1: omega_out=-omega_in*z_in/z_out for external ideal gears, no backlash or torque model. Integer positive teeth. Gear geometry/contact validation is separate.

## Electrical
electrical.resistor@1: I=U/R; P=U²/R, ideal constant R>0. Signed voltage, positive dissipation. Not an electrical network solver.

## Optical
optical.beer@1: A=epsilon*c*l, decadic molar absorptivity in m²/mol (multiply L/(mol cm) by 0.1), ideal monochromatic absorption without stray light, scattering or saturation.

## Fluid
fluid.orifice@1: Q=Cd*A*sqrt(2gh), incompressible quasi-steady gravity discharge, nonnegative head, empirical Cd in [0,1]. fluid.transfer@1: bounded volume transfer min(source, free capacity, Q*dt), fixed density, no pressure calculation.
diffusionStep (direct library only): cell-centered uniform 1D finite-volume explicit update with no-flux ends, constant D, D*dt/dx²<=0.5. Conserves discrete mass on equal-volume cells. Not CFD.

## Numerics
RK4 for smooth nonstiff ODEs; fixed step; check convergence and stability, discontinuities require event splitting. No universal timestep or stiff solver implemented.

## References
- OpenStax University Physics: https://openstax.org/details/books/university-physics-volume-2
- Levenspiel, Chemical Reaction Engineering, 3rd ed., Wiley, ISBN 978-0-471-25424-9.
- COMSOL model builder (architectural inspiration, not a replica): https://www.comsol.com/comsol-multiphysics/model-builder
