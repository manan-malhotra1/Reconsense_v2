# Tolerance logic

Canonical definition of how numeric (especially amount) tolerances are defined and applied during matching. This is the single source of truth for tolerance behavior; product PRDs reference this doc.

---

## Purpose

Tolerances allow two amounts to be considered “equal” for matching when they differ within an allowed range (e.g. rounding, fees, currency conversion). Without tolerance, only exact amount match would succeed.

---

## Tolerance types

### 1. Absolute tolerance

- **Definition:** `|source_amount - target_amount| ≤ absolute_value`.
- **Example:** Tolerance = 0.01 → 100.00 and 100.01 match.
- **Typical use:** Rounding, fixed fee already reflected on one side.
- **Currency:** Applied in the same currency; cross-currency requires explicit conversion first.

### 2. Percentage tolerance

- **Definition:** `|source_amount - target_amount| / max(|source|, |target|, 1) ≤ percentage / 100`.
- **Example:** 1% tolerance → 100.00 and 101.00 match (difference 1, 1% of 100).
- **Typical use:** Proportional differences (e.g. FX, percentage fees).
- **Edge:** Zero amounts: use a small denominator or treat zero vs non-zero as configurable (e.g. allow only if both zero, or use absolute for zero).

### 3. Combined (absolute + percentage)

- **Definition:** Match if **either** absolute **or** percentage condition holds.
- **Example:** Within 0.02 OR within 0.5% — accommodates both small fixed and small percentage variances.
- **Config:** Two parameters: `absolute_value`, `percentage_value`.

---

## Per-field tolerance

- Different amount fields can have different tolerances (e.g. gross amount 1%, fee amount 0.01 absolute).
- Matching rules can require:
  - **All** configured amount fields within their tolerances, or
  - **Any** one amount field within tolerance (configurable per rule set).
- Non-amount fields (references, dates) use exact or contains rules; see [matching rules](matching_rules.md).

---

## Configuration scope

- Tolerances are configured per **tenant** and/or per **batch type** (or recon type).
- Same config is used for the whole batch run; no per-transaction override in core logic.
- Values: absolute (decimal), percentage (decimal), and which fields they apply to.

---

## Evaluation order (with matching)

1. Rule engine evaluates match rules (e.g. reference exact, reference contains).
2. When a rule involves amount, the configured tolerance for that amount field is applied.
3. If reference(s) match and amount(s) within tolerance ⇒ pair is matched.
4. If reference matches but amount out of tolerance ⇒ no match (exception).
5. Unmatched records become exceptions per [exception workflow](exception_workflow.md).

---

## References

- [Matching rules](matching_rules.md) — How rules use tolerance for amount comparison.
- [Tolerance Matching PRD](../product/tolerance_matching.md) — Product scope and config UI.
