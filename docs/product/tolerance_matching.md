# Tolerance matching — PRD

## Goal

Allow users to configure amount (and numeric) tolerances used during matching so that small differences (rounding, fees) still count as a match. Behavior is defined in [domain tolerance logic](../domain/tolerance_logic.md); this PRD covers product scope and config UX.

## Scope

- **In scope:** UI and/or API to configure tolerance per tenant or batch type: absolute value, percentage, or both. Per-field tolerance (e.g. gross amount 1%, fee amount 0.01 absolute). Config is stored and used by [matching engine](./matching_engine.md); evaluation follows [tolerance logic](../domain/tolerance_logic.md).
- **Out of scope:** Per-transaction overrides; currency conversion rules (define separately if needed).

## Key behaviors / acceptance criteria

- User can set absolute and/or percentage tolerance; can assign to specific amount fields. Validation: non-negative values; percentage 0–100 or similar.
- Saved tolerance config is part of (or linked from) rule/config used at match time. Engine applies it per [domain/tolerance_logic.md](../domain/tolerance_logic.md).
- UI clearly explains effect (e.g. “Amounts within 0.01 or 1% will match”). See [Tolerance logic](../domain/tolerance_logic.md) for semantics.

## References

- **Domain (canonical):** [Tolerance logic](../domain/tolerance_logic.md).
- **Product:** [Matching engine](./matching_engine.md), [Matching rules](./matching_rules.md).
- **Data model:** [Config](../data/data_models.md#config-rules-tolerance).
