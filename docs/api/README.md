# ReconSense API

API contract for core endpoints. Use for integration, client code generation, and testing.

---

## Contract

- **[openapi.yaml](openapi.yaml)** — OpenAPI 3.0 specification for:
  - **Auth:** Login, bearer token.
  - **Batches:** List, create, get, run matching.
  - **Ingestion:** Upload file (multipart, optional Idempotency-Key).
  - **Exceptions:** List by batch, get, patch (propose, approve, reject, close).
  - **Partners:** List.
  - **Reports:** Revenue report (by partner, LOB, date range).
  - **Audit:** Query audit log (filters: date, actor, action, entity).

All endpoints except `/health` and `/auth/login` require `Authorization: Bearer <token>`. Tenant is derived from the authenticated user.

---

## Error responses

See [Error handling strategy](../engineering/error_handling_strategy.md). API uses standard HTTP status codes and a consistent JSON error shape (`code`, `message`, `details`, optional `request_id`).

---

## Versioning

API prefix `/v1`. Backward-incompatible changes introduce a new version (e.g. `/v2`); previous version supported for a documented period.

---

## References

- [Error handling strategy](../engineering/error_handling_strategy.md)
- [Security and compliance](../security_and_compliance.md)
- [Data models](../data/data_models.md)
