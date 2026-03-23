# ReconSense — Cursor context

Use this file to give the AI shared context about the project.

## What ReconSense is

ReconSense is an **enterprise financial reconciliation platform**. It automates ingestion of transaction data from multiple sources, runs configurable matching (with tolerances), detects exceptions, and supports governed exception resolution (maker-checker) with full audit. Core flows: **ingestion → matching → exception handling**; see `docs/vision/` and `docs/README.md`.

Key areas:

- **frontend/** — UI application (React, TypeScript, Tailwind)
- **backend/** — Backend services (Python/FastAPI, Postgres, Redis, Kafka)
- **infrastructure/** — Deployment and infrastructure
- **docs/** — Product and technical documentation
  - **docs/vision/** — Problem statement and product vision
  - **docs/architecture/** — System design, services, data flow
  - **docs/domain/** — **Canonical** behavior: matching rules, tolerance logic, exception workflow
  - **docs/data/** — Data models and entities
  - **docs/design/** — Design system, screen flows, UI patterns
  - **docs/engineering/** — Tech stack, coding and testing guidelines
  - **docs/product/** — Feature PRDs (goals, scope; link to domain for behavior)
- **ai_agents/** — AI agent definitions and prompts
- **scripts/** — Setup and automation

## For the AI

- Prefer patterns and tech choices in `docs/` (architecture, engineering, design).
- **Implement matching, tolerance, and exception behavior per `docs/domain/`** — that is the single source of truth. See `.cursor/rules/domain_rules.md`.
- Follow rules in `.cursor/rules/` for coding, testing, and architecture.
- Use `.cursor/prompts/` when doing code review or test generation.

## Updating this file

Add project-specific context here (e.g. env vars, API base paths, key conventions) so Cursor has consistent context across sessions.
