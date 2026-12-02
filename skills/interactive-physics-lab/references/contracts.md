# Contracts and determinism

Model IR v1: {"version":1,"blocks":[{"id":"a","model":"electrical.resistor@1","inputs":{"U":{"value":12,"unit":"V"},"R":{"value":6,"unit":"ohm"}}}]}.
Inputs are exact named ports, literals {value,unit} or {from:[blockId,outputPort]}. Units must match exactly; convert explicitly before linking. No eval, expressions, or code interpolation. runGraph returns typed outputs. Graph is a one-shot DAG; it is not a general co-simulation engine. For time stepping, feed previous state explicitly to a step function at fixed dt. Record initial state, event sequence, solver version, dt and outputs. Numerical reproducibility is tolerance-based across engines, not a guarantee of bitwise equivalence.

Block additions: unique versioned ID, inputs/outputs with units, pure implementation, formula, domain, reference, analytic benchmark, failure tests and conservation checks where applicable. Cycles/algebraic loops rejected; future implicit solver, convergence and residual checks required. Distinguish physical connection graph, assembly graph, event graph and rendering order.

## Timeline
`runTimeline(spec,{dt,steps,clocks:[blockId],feedback:[{from:[blockId,output],to:[blockId,input]}],events:[{tick,id,port,value:{value,unit}}]})`. Tick 0 events apply before first solve. Outputs timestamped (tick+1)*dt. Feedback commits after each DAG evaluation, so cycles across steps are allowed; simultaneous algebraic cycles are still rejected. Clocks, feedback targets and event targets cannot conflict. Only literal ports can be changed. Input model is cloned; no wall clock. Sequential explicit coupling is not an implicit coupled solver; check splitting error and step refinement.
