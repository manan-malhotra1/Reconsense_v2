# Matching rules

Canonical definition of how reconciliation matching is configured and evaluated. This is the single source of truth for matching behavior; product PRDs reference this doc.

---

## Purpose

Matching rules define how **source** records (e.g. internal ledger) are compared to **target** records (e.g. partner file) to decide if they represent the same transaction. Unmatched records become [exceptions](exception_workflow.md).

---

## Rule types

### 1. Exact match

- One or more fields must be equal (e.g. `external_reference`, `transaction_id`).
- Case sensitivity and trimming are configurable (e.g. trim whitespace, ignore case for references).
- Typical use: primary key or partner reference.

### 2. Contains match

- A field on one side **contains** the value from the other (e.g. target reference contains source reference, or vice versa).
- Useful when partners send truncated or prefixed references.
- Configurable: which side contains which; substring position if needed.

### 3. Multi-field match

- Combination of conditions (e.g. reference exact AND amount within [tolerance](tolerance_logic.md)).
- All specified conditions must hold for a match.
- Evaluation order: typically by priority (e.g. try exact first, then contains, then amount-only with tolerance).

### 4. Automatic field detection (intelligence)

- System infers which columns are references, amounts, dates (e.g. by name, sample data).
- Inferred fields can be used in rule config or suggested to the user for confirmation.
- Rules are still explicit; detection only suggests or pre-fills configuration.

---

## Rule evaluation

- Rules are ordered by **priority**. First rule that matches a pair wins; that pair is marked matched and not considered again.
- One-to-one: each source record matches at most one target record, and vice versa (configurable: allow one-to-many if needed).
- Unmatched records after all rules are applied become exceptions (one exception per unmatched source or target, or grouped by config).

---

## Configuration (per batch or tenant)

- Rule set: list of rules with type, field(s), and parameters (e.g. trim, case-sensitive).
- Tolerance is configured separately; see [tolerance logic](tolerance_logic.md). Rules may reference “amount within tolerance” as a condition.
- Matching is deterministic: same input + same config ⇒ same matches and exceptions.

---

## Amount handling

- Multiple amount columns (e.g. gross, fee, net) can be configured. Matching may require:
  - One amount within tolerance, or
  - All relevant amounts within tolerance (per-field tolerance).
- See [tolerance logic](tolerance_logic.md) for absolute vs percentage and per-field rules.

---

## References

- [Tolerance logic](tolerance_logic.md) — How amount and numeric tolerances work.
- [Matching Engine PRD](../product/matching_engine.md) — Product scope and UX.
- [Matching Rules PRD](../product/matching_rules.md) — Config UI and management.
