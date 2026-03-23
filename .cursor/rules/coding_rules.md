# Coding rules

Cursor should follow these when writing or editing code.

## Style and format

- Use the project’s existing style (indentation, quotes, semicolons, etc.). Match surrounding code.
- Keep lines readable (e.g. wrap long lines; avoid excessive nesting).
- Use meaningful names for variables, functions, and types; avoid abbreviations unless conventional.

## Structure

- Prefer small, single-purpose functions and modules.
- Avoid duplication; extract shared logic into clear helpers or modules.
- Place code in the appropriate layer (e.g. don’t put business logic in UI or in HTTP handlers).

## Quality

- Handle errors explicitly; don’t swallow exceptions without logging or rethrowing.
- Validate inputs at boundaries (API, user input); use types and/or runtime checks as appropriate.
- Prefer immutability and pure functions where it improves clarity and safety.

## Documentation and comments

- Comment “why” rather than “what” when the code isn’t self-explanatory.
- Keep public APIs (functions, endpoints, types) documented (docstrings, JSDoc, or `docs/`).
- Update comments and docs when behavior changes.

## References

- Use `docs/engineering/coding_guidelines.md` for project-specific conventions.
- Use `docs/architecture/` and `.cursor/rules/architecture_rules.md` for structural decisions.
