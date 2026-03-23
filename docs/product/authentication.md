# Authentication — PRD

## Goal

Secure access to ReconSense so only authorized users can perform actions, with tenant isolation and role-based permissions (e.g. Admin, Maker, Checker, Viewer, CFO). **Login** supports multiple login types (email/password, SSO, MFA); **user management** allows Admin to manage users and roles for all personas.

## Scope

- **In scope:** **Login** (email/password and SSO; MFA when required), session management, logout. **User management:** Admin can list, add, and edit users and assign role, tenant, and LOB access — see [User management](user_management.md). **User profile:** Any user can view profile and change password or manage MFA where applicable. Role assignment per user per tenant. API and UI enforce auth and tenant context on every request. **Screens:** [Login wireframe](../design/wireframes/login.md) (entry), [User management](user_management.md) (list, add, edit), [User profile wireframe](../design/wireframes/user_profile.md) — cover all personas and login types.
- **Out of scope:** Detailed IAM design (e.g. fine-grained resource permissions); self-service registration (unless defined elsewhere).

## Key behaviors / acceptance criteria

- Unauthenticated users are redirected to **login screen** (email/password or SSO; MFA step when required). See [Login wireframe](../design/wireframes/login.md).
- Authenticated requests carry user identity and tenant; backend resolves tenant and scopes all data access by tenant.
- Roles (Admin, Maker, Checker, Viewer, CFO) are enforced for maker-checker and config; see [Exception workflow](../domain/exception_workflow.md) and [Security and compliance](../security_and_compliance.md).
- **Admin** manages users in Settings → Users (list, add, edit, role, LOB access). All personas map to roles; see [User management](user_management.md).
- Sensitive data (passwords, tokens) are not logged; see [Coding guidelines](../engineering/coding_guidelines.md).

## References

- **Product:** [User management](user_management.md) (personas, roles, login types, user screens).
- **Design:** [Login wireframe](../design/wireframes/login.md), [User management wireframe](../design/wireframes/user_management.md), [User profile wireframe](../design/wireframes/user_profile.md).
- **Domain:** [Exception workflow](../domain/exception_workflow.md) (maker-checker roles).
- **Data model:** [User](../data/data_models.md#user), [Tenant](../data/data_models.md#tenant).
