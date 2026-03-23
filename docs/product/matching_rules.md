# Matching rules — PRD

## Goal

Allow users to configure how source and target records are matched: rule types (exact, contains, multi-field), field selection, and priority. Config is used by the [matching engine](./matching_engine.md); behavior is defined in [domain matching rules](../domain/matching_rules.md).

## Scope

- **In scope:** UI and/or API to create and edit rule sets (per tenant or batch type). Each rule: type (exact, contains, multi-field), field(s), options (e.g. trim, case-sensitive). Order/priority of rules. Optional: auto-detect fields (suggest references, amounts) for user to confirm. Stored config is referenced by batch at run time.
- **Out of scope:** Custom scripting; rule versioning and A/B testing (future).

## Key behaviors / acceptance criteria

- User can define a list of rules with type and parameters. Order defines evaluation priority; engine behavior follows [domain/matching_rules.md](../domain/matching_rules.md).
- Validation: invalid config (e.g. unknown field, missing required param) is rejected with clear message.
- Saved config can be applied to a batch (or set as default for a batch type). Matching engine uses this config; see [Matching engine PRD](./matching_engine.md).
- Optional: suggest reference/amount columns from sample data; user confirms or edits.

## References

- **Domain (canonical):** [Matching rules](../domain/matching_rules.md).
- **Product:** [Matching engine](./matching_engine.md); [Tolerance matching](./tolerance_matching.md) (amount rules use tolerance).
- **Data model:** [Config](../data/data_models.md#config-rules-tolerance).
