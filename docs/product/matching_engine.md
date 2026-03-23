# Matching engine — PRD

## Goal

Run the reconciliation matching for a batch: compare source and target records using configured rules and tolerances, produce matches and exceptions, and persist results for reporting and exception handling.

## Scope

- **In scope:** Execution of matching per [matching rules](../domain/matching_rules.md) and [tolerance logic](../domain/tolerance_logic.md). Input: batch + config (rules, tolerance). Output: match pairs and unmatched records (exceptions). Deterministic and repeatable for same input. API or job to “run matching” for a batch; state transition to “matched” or “failed” with error info.
- **Out of scope:** UI for defining rules (see [Matching rules PRD](./matching_rules.md)); real-time matching during ingestion (batch-based only for now).

## Key behaviors / acceptance criteria

- Matching run reads source and target data for the batch, applies rule set and tolerance config, writes Match and Exception records. Unmatched records become exceptions per [exception workflow](../domain/exception_workflow.md).
- Same batch + same config ⇒ same results (deterministic). Re-run overwrites or replaces results for that batch.
- Failures (e.g. missing data, config error) set batch status to failed and record error; no partial match state.
- See [Data flow](../architecture/data_flow.md) and [Data model](../data/data_models.md) (Match, Exception).

## References

- **Domain (canonical):** [Matching rules](../domain/matching_rules.md), [Tolerance logic](../domain/tolerance_logic.md).
- **Product:** [Matching rules PRD](./matching_rules.md) (config UI); [Exception workflow](../domain/exception_workflow.md).
- **Data model:** [Match](../data/data_models.md#match), [Exception](../data/data_models.md#exception), [ReconBatch](../data/data_models.md#reconbatch).
