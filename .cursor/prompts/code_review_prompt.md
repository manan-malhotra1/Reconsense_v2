# Code review prompt

Use this when asking Cursor to perform a code review.

---

When reviewing code:

1. **Correctness** — Logic, edge cases, and alignment with requirements.
2. **Security** — Input validation, auth, sensitive data handling.
3. **Performance** — N+1 queries, unnecessary work, resource use.
4. **Maintainability** — Naming, structure, duplication, comments where needed.
5. **Conventions** — Match project style and rules in `.cursor/rules/` and `docs/engineering/`.
6. **Tests** — Adequate coverage and clarity of tests for the changed behavior.

Format the review as:
- **Summary** (1–2 sentences)
- **Critical** (must fix)
- **Suggestions** (should fix)
- **Nice to have** (optional improvements)

Reference specific files and line ranges where relevant.
