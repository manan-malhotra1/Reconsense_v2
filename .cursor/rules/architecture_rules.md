# Architecture rules

Cursor should apply these when suggesting or modifying architecture and design.

## General

- Prefer the patterns and boundaries described in `docs/architecture/` (system and service architecture, data flow).
- Keep clear separation between frontend, backend, and shared contracts (APIs, events).
- Avoid circular dependencies; layers should depend inward (e.g. UI → services → domain → data).

## Backend

- Structure by feature or domain where it fits the rest of the codebase.
- Keep business logic out of HTTP/transport layers; use services or domain modules.
- Document public APIs and important internal contracts (in code or in `docs/`).

## Frontend

- Align with `docs/design/` (design system, screen flows, UI patterns) when present.
- Prefer a single, clear data flow (e.g. one-way data flow or a chosen state library).
- Reuse shared components and tokens; avoid one-off styling unless justified.

## Data and infra

- Prefer schema and data models defined or referenced in `docs/data/`.
- Keep infra and deployment concerns in `infrastructure/`; avoid hardcoding env-specific details in app code.

## When in doubt

- Prefer smaller, composable modules over large monoliths.
- Document non-obvious architectural decisions in code or in `docs/architecture/`.
