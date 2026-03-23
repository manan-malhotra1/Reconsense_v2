# Testing rules

Cursor should follow these when writing or suggesting tests.

## What to test

- **Behavior, not implementation** — Assert outcomes and contracts, not internal details.
- **Public API** — Prefer testing through public functions, components, or endpoints.
- **Edge cases** — Empty input, missing data, errors, and boundary conditions relevant to the feature.
- **Critical paths** — Focus on flows that affect correctness, security, or money.

## How to test

- **Isolation** — Mock external services, DB, and network; tests should not depend on real external state.
- **Determinism** — No flaky tests; avoid time, random, or shared mutable state unless controlled.
- **Speed** — Prefer fast unit tests; put slower integration or E2E tests in a separate suite if the project does so.
- **One concern per test** — Each test should verify one logical behavior; use `describe` to group related cases.

## Naming and structure

- Use descriptive names (e.g. `it('returns 400 when request body is invalid')`).
- Group by feature or module with `describe`; keep setup/teardown minimal and clear.
- Prefer the project’s existing test layout and naming (see `docs/engineering/testing_guidelines.md`).

## Coverage and maintenance

- Add or update tests when adding or changing behavior; avoid leaving untested critical code.
- Refactor tests when refactoring production code; keep tests readable and stable.
- Prefer stability over testing implementation details; avoid brittle mocks of internals.

## References

- Use `docs/engineering/testing_guidelines.md` for project-specific testing standards.
- Use `.cursor/prompts/test_generation_prompt.md` when asking for generated tests.
