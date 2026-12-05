# Test plan — QualityForge (`QualityForge-Playwright`)
## Scope
ParaBank web login, registration, account opening, transfers, bill-payment validation, loan decision, authenticated account API, session boundaries, accessibility and responsive layout. Public demo: navigation/rendering only. All other tests require a disposable owned local instance. Performance is a tiny local smoke, not a load-capacity study.
## Strategy
Risk-based priorities: P0 authentication/session/financial correctness; P1 API contracts and account functionality; P2 usability/visual coverage. Use equivalence partitioning (blank and invalid input), boundary values ($0.01), decision checks and state transition (login/logout). Every mutation uses a fresh synthetic user. No shared data reset. Default one worker and no retry. Local state accumulates; dispose of your own test instance when appropriate.
## Entry criteria
Node 22+, dependencies installed, Chromium available, target reachable. Local suite additionally requires explicit local authorization and a working ParaBank install.
## Exit criteria
All mandatory P0/P1 tests executed or explicitly blocked; actual failures triaged; report artifacts reviewed for credentials; no claim of release readiness from an incomplete run.
## Out of scope
Real money, real customer data, public security scans/load tests, penetration testing, regulatory certification, full manual accessibility audit. Demo behavior can differ from desired banking requirements.
