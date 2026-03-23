# Test generation prompt

Use this when asking Cursor to generate or extend tests.

---

When generating tests:

1. **Scope** — Cover the file or function(s) in question; include happy path and important edge/error cases.
2. **Style** — Follow the project’s testing framework and patterns (see `docs/engineering/testing_guidelines.md` and `.cursor/rules/testing_rules.md`).
3. **Isolation** — Mock external deps (APIs, DB, etc.); tests should be deterministic and fast.
4. **Naming** — Use clear, descriptive test names (e.g. `it('returns 404 when resource is missing')`).
5. **Structure** — Group with `describe` blocks; one logical assertion per test where practical.

If the project uses a specific runner (e.g. Jest, pytest), generate tests in that format. Prefer adding tests alongside existing ones rather than duplicating style.
