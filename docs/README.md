# ReconSense documentation

Product and technical documentation for ReconSense. Start here to find the right doc.

---

## Doc map

| Section | Purpose | When to use |
|--------|---------|-------------|
| [Vision](./vision/) | Why we build, problem statement, product vision | Onboarding, roadmap, prioritization |
| [Architecture](./architecture/) | System design, services, data flow | Building or changing system structure |
| [Domain](./domain/) | **Canonical** behavior: matching, tolerance, exceptions | Implementing core reconciliation logic |
| [Data](./data/) | Data models, entities, schemas | Persistence, APIs, contracts |
| [Design](./design/) | UI system, screen flows, patterns | Frontend and UX work |
| [Engineering](./engineering/) | Tech stack, coding and testing standards | Day-to-day development |
| [Product](./product/) | Feature PRDs (goals, scope, acceptance criteria). Includes **recon types**, LOB, partners & commission, **user management** (all personas, login types), admin configuration, revenue reports, CFO dashboard, ingestion status. | Feature specs; link to domain for behavior |

---

## Reading order

- **New to the project:** [Problem statement](./vision/problem_statement.md) → [Product vision](./vision/product_vision.md) → [Service architecture](./architecture/service_architecture.md) → [Data flow](./architecture/data_flow.md).
- **Implementing matching or exceptions:** [Domain](./domain/) (matching rules, tolerance logic, exception workflow) then the related [Product PRDs](./product/).
- **UI work:** [Design system](./design/design_system.md), [Screen flows](./design/screen_flows.md), [UI patterns](./design/ui_patterns.md), [Wireframes](./design/wireframes/README.md), [Personas](./design/personas.md), [Config flows](./design/config_flows.md), [Accessibility](./design/accessibility.md), [Error and empty states](./design/error_and_empty_states.md).
- **Standards:** [Tech stack](./engineering/tech_stack.md), [Coding guidelines](./engineering/coding_guidelines.md), [Testing guidelines](./engineering/testing_guidelines.md), [Error handling](./engineering/error_handling_strategy.md), [NFRs](./engineering/non_functional_requirements.md), [Security and compliance](./security_and_compliance.md).
- **API:** [OpenAPI](./api/openapi.yaml) and [API README](./api/README.md).
- **Operations:** [Runbooks](./engineering/runbooks/README.md) (deploy, rollback, incident, DR).

---

## Canonical sources

- **Exception workflow:** Defined in [domain/exception_workflow.md](./domain/exception_workflow.md). Product PRDs reference it.
- **Matching rules:** Defined in [domain/matching_rules.md](./domain/matching_rules.md). Product PRDs reference it.
- **Tolerance logic:** Defined in [domain/tolerance_logic.md](./domain/tolerance_logic.md). Product PRDs reference it.

Keep domain docs as the single source of truth for behavior; product docs describe goals, scope, and UX.
