# Loss-of-control and DAP pilot

This pilot tags EU policy instruments in `data/loc_dap_tags.csv` using Apollo Research's Loss of Control Playbook taxonomy and DAP framework. Tags are analyst coding over verified tracker rows. They do not change source facts and should not be quoted as legal findings without human review.

## Degrees

- **Deviation:** harm or inconvenience that is relatively easy to contain.
- **Bounded:** great damage or suffering that is difficult but possible to contain.
- **Strict:** maximally severe and permanent loss of control, including human extinction.
- **Multiple:** spans Deviation and indirect Bounded relevance, usually implementation or enforcement infrastructure.
- **Not applicable:** promotion or strategy instrument rather than a control.

Strict requires explicit text. Generic safety, systemic-risk or frontier language is coded Bounded at most in this pilot.

## DAP

- **Deployment context:** sector, user, environment and oversight.
- **Affordances:** tools, data, compute, money, code, internet, robots or other models the system can reach.
- **Permissions:** authorisation, least privilege, human approval, revocation and shutdown.

## Pilot result, 29 December 2026

75 instruments tagged: 34 Deviation, 5 Bounded, 0 Strict, 10 Multiple, 26 Not applicable.

The five Bounded-coded records are EU-level systemic or frontier-facing instruments: Digital Services Act, European AI Office, EU AI Act, General-Purpose AI Code of Practice, and the ENISA/CERT-EU frontier-model code-review advisory. National implementation and market-surveillance rows are mostly Multiple because their Bounded relevance is indirect through enforcement capacity.

## Review rules

1. Tag what the provision does, not what a strategy aspires to.
2. Every inferred tag carries a note.
3. Low-confidence tags stay out of headline charts.
4. Double-code a sample before ASEAN or MENAT comparison.
5. Fortnightly EU updates should tag new instruments in the same PR and rerun `scripts/check_loc_dap.py`.

## Reproduce

`python3 scripts/tag_loc_dap_pilot.py`

`python3 scripts/check_loc_dap.py`
