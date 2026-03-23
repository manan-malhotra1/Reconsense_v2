# User management — PRD

## Goal

Provide **screens for all personas and login types**: (1) **Login** — email/password, SSO, and MFA entry so users can sign in; (2) **User management** — Admin can list, create, and edit users and assign **role**, **tenant**, and optional **LOB access** so the right people have the right access; (3) **User profile / account** — any logged-in user can view their profile and, where applicable, change password or manage MFA. Roles align with [personas](../design/personas.md) and [RBAC](../security_and_compliance.md).

---

## Personas and roles (mapping)

| Persona | Role(s) | Login types | Primary screens after login |
|--------|---------|-------------|-----------------------------|
| **Operations / Recon analyst** | Maker, Checker, or Viewer | Email/password or SSO | Dashboard, Ingestion, Batches, Exceptions |
| **Maker** | Maker | Email/password or SSO | Dashboard, Exceptions (propose), Batches |
| **Checker** | Checker | Email/password or SSO (+ MFA recommended) | Dashboard, Exceptions (approve/reject) |
| **CFO / Finance leadership** | CFO | Email/password or SSO | CFO dashboard, Reports |
| **Admin / Configurator** | Admin | Email/password or SSO (+ MFA recommended) | Settings (Recon types, Partners, LOB, Users, Rules, Tolerance), Dashboard |
| **Auditor / Compliance** | Viewer or Auditor | Email/password or SSO | Audit log, Reports |

All roles use the **same login screen**; login type (email/password vs SSO) is chosen on the login page or determined by tenant/org config (e.g. SSO only for enterprise).

---

## Login types (supported in UI)

| Login type | UI / flow | Notes |
|------------|-----------|--------|
| **Email + password** | Login page: Email and Password fields, “Sign in”. Optional “Forgot password?”. | Primary for non-SSO tenants. Passwords never logged; hashed at rest. |
| **SSO (SAML 2.0 / OIDC)** | Login page: “Sign in with SSO” or “Sign in with [Org name]”. Redirect to IdP; return with token. | Tenant or org can be selected first (e.g. “Your organization”) then redirect to IdP. |
| **MFA (TOTP)** | After password or SSO: “Enter code” (6-digit) or “Use authenticator app”. Optional “Remember this device”. | Recommended for Checker, Admin. Can be enforced per tenant/role. |

**Single login screen** can offer:
- **Email + Password** (default tab or form).
- **Sign in with SSO** (button or link) — may prompt for tenant/org first, then redirect to IdP.
- After first factor, if MFA required: **MFA step** (code or app).
- **Forgot password?** (email/password only); **Remember me** (optional).

---

## Scope

### In scope

- **Login screen(s):** One login page supporting email/password and SSO entry; MFA step when required. Clear labels and errors (invalid credentials, SSO failure, MFA required). Redirect to dashboard (or tenant default) after success.
- **User management (Admin only):** List users (tenant-scoped), Add user, Edit user. Per user: email, display name (optional), **role** (Admin, Maker, Checker, Viewer, CFO), **tenant** (if multi-tenant), optional **LOB access** (which LOBs this user can see). Deactivate user (no delete; revoke access). Audit: user created/updated/deactivated.
- **User profile / account:** Logged-in user can open Profile (or Account) from header. View: email, display name, role, tenant. If email/password: “Change password”. If MFA available: “Manage two-factor” (enable/disable, backup codes). No edit of role/tenant (Admin only in User management).
- **Role-based visibility:** UI shows/hides menu items and actions by role (e.g. Settings only for Admin; CFO dashboard only for CFO; propose/approve by Maker/Checker). See [Security and compliance](../security_and_compliance.md).

### Out of scope

- Self-service registration (users created by Admin only unless otherwise defined).
- Multiple tenants per user (one user → one tenant in MVP; can extend later).
- Fine-grained resource permissions (e.g. per-batch); role-level only for MVP.

---

## Key behaviors / acceptance criteria

- **Login:** Unauthenticated user sees login page. Email/password or SSO completes; if MFA required, user sees MFA step. On success, redirect to app (dashboard or configured home). On failure, clear message (e.g. “Invalid email or password”; “SSO sign-in failed”).
- **User management:** Admin opens Settings → Users. Sees list of users (email, name, role, tenant, status). Can Add user (email, name, role, tenant, LOB access) and set initial password or “Send invite”. Can Edit user (change role, LOB access, deactivate). Changes audited.
- **User profile:** Any user can open Profile; sees own info and can change password (if email/password) or manage MFA. Role/tenant are read-only.
- **Personas:** Each persona (Operations, Maker, Checker, CFO, Admin, Auditor) has a mapped role; after login they see the screens appropriate to that role. Same login screen for all; different post-login experience by role.

---

## References

- [Authentication](authentication.md), [Security and compliance](../security_and_compliance.md) (RBAC, login types).
- [Personas](../design/personas.md), [Admin configuration](admin_configuration.md).
- [Wireframes: Login](../design/wireframes/login.md), [User management](../design/wireframes/user_management.md), [User profile](../design/wireframes/user_profile.md).
- Data model: [User](../data/data_models.md#user), [Tenant](../data/data_models.md#tenant).
