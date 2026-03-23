# Domain rules

Cursor should apply these when implementing or changing reconciliation logic (matching, tolerance, exceptions).

## Single source of truth

- **Matching behavior** is defined in `docs/domain/matching_rules.md`. Implement rule types (exact, contains, multi-field), evaluation order, and one-to-one semantics as specified.
- **Tolerance behavior** is defined in `docs/domain/tolerance_logic.md`. Implement absolute, percentage, and per-field tolerance exactly as specified. Do not add product-only tolerance semantics without updating the domain doc.
- **Exception workflow** (states, transitions, maker-checker) is defined in `docs/domain/exception_workflow.md`. State machine and allowed transitions in code must match the doc. Product PRDs describe UX and scope; domain describes behavior.

## When changing behavior

- If you change how matching, tolerance, or exception workflow works, update the corresponding file in `docs/domain/` first (or in the same change). Keep domain docs and code in sync.
- Product docs (`docs/product/*.md`) reference domain; they do not redefine behavior. Update product PRDs only if scope or acceptance criteria change.

## References

- `docs/README.md` — Doc map and canonical sources.
- `docs/domain/` — matching_rules.md, tolerance_logic.md, exception_workflow.md.
