# Operational runbooks

Procedures for deploy, rollback, incident response, and disaster recovery. Keep runbooks up to date when infrastructure or release process changes.

---

## Index

| Runbook | Purpose |
|---------|---------|
| [Deploy](deploy.md) | Standard deployment to a target environment. |
| [Rollback](rollback.md) | Revert to a previous version after a bad release. |
| [Incident response](incident_response.md) | Detect, triage, mitigate, and communicate during an incident. |
| [Disaster recovery](disaster_recovery.md) | Restore service in a DR scenario (region/DC failure). |

---

## Prerequisites

- Access to deployment and infrastructure tooling (e.g. CI/CD, Kubernetes, Terraform) per role.
- Access to monitoring and logs (e.g. Grafana, CloudWatch, Datadog).
- Secrets and config from secrets manager; never in runbooks.
- Contact list for escalation (on-call, product, security) — maintain separately.

---

## References

- [Non-functional requirements](../non_functional_requirements.md) (RTO, RPO, availability)
- [Security and compliance](../../security_and_compliance.md)
- [Error handling strategy](../error_handling_strategy.md)
