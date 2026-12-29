# Review: EU LoC/DAP pilot, 29 December 2026

Scope: all 75 policy instruments in `data/instruments.csv`, tagged in separate `data/loc_dap_tags.csv`. No source rows changed.

Result: 34 Deviation, 5 Bounded, 0 Strict, 10 Multiple, 26 Not applicable.

Bounded-coded: EU-P-02 Digital Services Act; EU-P-03 European AI Office; EU-P-04 EU AI Act; EU-P-07 General-Purpose AI Code of Practice; EU-P-12 ENISA/CERT-EU frontier-model code-review advisory.

Checks: `python3 scripts/check_loc_dap.py` passes. Tag IDs match instrument IDs. Strict requires explicit basis.

Human review needed: whether national AI Act implementation rows should remain Multiple or move to Deviation; whether strategies with defence/security chapters deserve Bounded notes; whether compute measures should be tagged in the next fortnightly cycle.
