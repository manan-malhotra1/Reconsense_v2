# Security and compliance

Single source of truth for security posture, compliance scope, and controls. Referenced by [Authentication](product/authentication.md), [Audit logs](product/audit_logs.md), and [Architecture](architecture/service_architecture.md).

---

## 1. Authentication model

### Identity and login

- **Primary:** Email + password with secure password policy (min length, complexity). Passwords hashed with a strong one-way algorithm (e.g. bcrypt/argon2); never stored or logged in plain text.
- **SSO (optional):** SAML 2.0 or OIDC for enterprise customers. Identity provider (IdP) asserts user identity and optional attributes (e.g. email, role mapping). ReconSense does not store IdP passwords.
- **MFA (recommended):** TOTP or equivalent for sensitive roles (e.g. checker, admin). Can be enforced per tenant or per role. Document in auth config.
- **Session:** Server-side or signed token (e.g. JWT) with reasonable expiry (e.g. 8–24 hours). Refresh token optional; logout invalidates session. Session binding to tenant and user; no cross-tenant session reuse.

### What is enforced

- Every API and UI request is authenticated (except public health/login endpoints). Unauthenticated → 401 (API) or redirect to login (UI).
- Identity is resolved to **user + tenant**. All data access is scoped by `tenant_id`; no cross-tenant reads or writes.
- See [Authentication PRD](product/authentication.md).

---

## 2. Authorization (RBAC)

### Role-based access control

- **Roles (per tenant):** Admin, Maker, Checker, Viewer (or equivalent). Optional: CFO (read-only access to CFO dashboard and revenue reports).
- **Admin:** Full tenant config (partners, LOB, users, matching rules, tolerance, commission). Can assign roles. Access to audit logs and operational dashboards.
- **Maker:** Can run ingestion, trigger matching, view batches and exceptions, **propose** exception resolutions. Cannot approve own proposals.
- **Checker:** Can **approve** or **reject** exception resolutions proposed by makers. Can view batches, exceptions, and reports. Cannot propose (or can, but cannot approve own).
- **Viewer:** Read-only access to dashboards and reports (no state changes, no config).
- **CFO:** Read-only access to CFO dashboard, revenue reports, and filtered audit as per policy. No config or exception actions.

### Enforcement

- Backend enforces role on every state-changing endpoint (e.g. propose resolution → requires Maker; approve → requires Checker; config update → Admin).
- UI hides or disables actions the user’s role cannot perform. API returns 403 Forbidden for unauthorized actions.
- Principle of least privilege: default new users to most restrictive role that fits their job.

---

## 3. Encryption

### Data in transit

- All client–server and service–service communication over **TLS 1.2+** (1.3 preferred). No plain HTTP for sensitive traffic.
- Certificates from a trusted CA; internal services may use mutual TLS (mTLS) where required.

### Data at rest

- **Database (PostgreSQL):** Encryption at rest via cloud/provider (e.g. AWS RDS, GCP encrypted disks). Key management per provider (KMS).
- **Object storage (files):** Server-side encryption (SSE) for ingested files; keys managed by cloud KMS.
- **Secrets (API keys, DB credentials, signing keys):** Stored in a secrets manager (e.g. Vault, cloud secret manager); never in code or config in plain text. Rotate on a defined schedule.

### Sensitive data handling

- Passwords, tokens, and API keys are never logged. Logs must not contain PII (e.g. full payment references) unless required by policy and redacted where possible.
- PII handling: define scope (e.g. user email, partner names) and retention; support redaction or pseudonymization in audit export if required by regulation.

---

## 4. Audit retention and immutability

- **Audit events** are append-only. No update or delete by application code. Deletion only via defined retention/archival process (e.g. after N years, archive to cold storage).
- **Retention:** Minimum 7 years for financial-relevant audit (or per regulatory requirement). Configurable per tenant; document in compliance policy.
- **Export:** Authorized users (e.g. Admin, compliance role) can export audit logs (filtered by tenant, date, actor, action) for regulators. Format and access logged.
- See [Audit logs PRD](product/audit_logs.md).

---

## 5. Regulatory scope

- **General:** ReconSense is built to support auditability and control (maker-checker, full audit trail) expected in financial operations. Exact regulatory mapping (e.g. PCI-DSS, SOC 2, GDPR, local financial regulations) is determined per deployment and jurisdiction.
- **SOC 2 (if pursued):** Controls documented here (auth, RBAC, encryption, audit) align with common trust criteria; formal audit and scope to be defined.
- **GDPR (if applicable):** Personal data (user identity, audit actor) processed per lawful basis; support data subject rights (access, rectification, erasure) and data processing agreement where required. PII in logs minimized and retention stated.
- **Industry-specific:** For regulated financial institutions, additional controls (e.g. segregation of duties, approval workflows) are reflected in maker-checker and audit design; specific regulations to be mapped per customer.

---

## 6. Secure development and operations

- **Dependencies:** Regular dependency scanning (e.g. Snyk, Dependabot); critical vulnerabilities patched on a defined SLA.
- **Code:** Security-sensitive changes (auth, RBAC, encryption, audit) require review. No secrets in repository.
- **Deployment:** Secrets injected at runtime; no production credentials in build artifacts. See [Runbooks](engineering/runbooks/README.md).
- **Incidents:** Security incidents follow [Incident response](engineering/runbooks/incident_response.md); data breach notification per policy and regulation.

---

## References

- [Authentication PRD](product/authentication.md)
- [Audit logs PRD](product/audit_logs.md)
- [Service architecture](architecture/service_architecture.md)
- [Coding guidelines](engineering/coding_guidelines.md) (logging, validation)
