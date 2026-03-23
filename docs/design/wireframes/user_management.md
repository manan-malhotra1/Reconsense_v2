# Wireframe: User management (Admin)

Admin-only screens to **list users**, **add user**, and **edit user** (role, tenant, LOB access). Covers management of all personas (Operations, Maker, Checker, CFO, Admin, Auditor) via role assignment. See [User management PRD](../../product/user_management.md) and [Security and compliance](../../security_and_compliance.md) (RBAC).

---

## 1. User list (Settings → Users)

### Entry

- **Breadcrumb:** Settings → Users.
- **H1:** “Users” or “User management”.
- **Description (optional):** “Manage users and roles for this tenant.”

### Actions

- **Add user** (primary button, top right).
- **Filters (optional):** Role (Admin, Maker, Checker, Viewer, CFO), Status (Active, Inactive). Search by email or name.

### Table

- **Columns:** Email, Display name, Role, Tenant (if multi-tenant), LOB access (e.g. “All” or “LOB A, LOB B”), Status (Active / Inactive), Last sign-in (optional), Actions (Edit, Deactivate).
- **Sortable:** Email, Role, Status. Default sort: Email A–Z.
- **Pagination:** 20 per page or “Load more”.
- **Empty state:** “No users yet. Add a user to get started.” CTA: “Add user”.
- **Row action:** Click row or “Edit” → Edit user screen (or side panel).

### Access

- Only **Admin** role can see Settings → Users and this list. Others get 403 or no nav.

---

## 2. Add user (modal or full page)

### Form

- **Email** (required). Type email.
- **Display name** (optional). Type text.
- **Role** (required). **Dropdown or radio:** Admin | Maker | Checker | Viewer | CFO. Short description per role (e.g. “Can configure system and manage users”) under or on hover.
- **Tenant** (if multi-tenant): Dropdown or pre-filled from context. Required.
- **LOB access (optional):** “All LOBs” (default) or multi-select “Restrict to LOBs: [ ] LOB A [ ] LOB B”. So user sees only selected LOBs in dashboard/reports.
- **Initial password (optional):** “Set password” (admin sets) or “Send invite email” (user sets password via link). If invite: no password field; “Send invite” CTA.
- **CTA:** “Add user” or “Send invite”. **Cancel** (secondary).

### Validation

- Email required and valid format; role required; tenant required if multi-tenant. Duplicate email in tenant → “User with this email already exists.”

### Success

- Toast or message: “User added” or “Invite sent to [email].” Return to list or stay to add another.

---

## 3. Edit user (modal or full page)

### Form (pre-filled)

- **Email** (read-only or editable per policy).
- **Display name** (editable).
- **Role** (editable). Same options: Admin, Maker, Checker, Viewer, CFO.
- **Tenant** (read-only in MVP or editable for super-admin).
- **LOB access** (editable): All LOBs or restrict to selected LOBs.
- **Status:** Active | Inactive (Deactivate). Inactive = user cannot sign in; no delete in MVP.
- **CTA:** “Save changes”. **Cancel**. Optional “Deactivate user” (danger, with confirm).

### Audit

- All changes (role, LOB, status) are audited. See [Audit logs PRD](../../product/audit_logs.md).

---

## 4. Persona ↔ role (for Admin reference)

When Admin adds/edits a user, role selection maps to persona:

| Role   | Typical persona        | What they can do (summary)                    |
|--------|------------------------|-----------------------------------------------|
| Admin  | Admin / Configurator  | Full config, user management, audit          |
| Maker  | Maker, Operations     | Propose resolutions, ingestion, batches      |
| Checker| Checker               | Approve/reject resolutions                    |
| Viewer | Operations, Auditor   | Read-only dashboards, reports, audit          |
| CFO    | CFO                   | CFO dashboard, revenue reports only          |

Admin does not “select persona”; Admin selects **role**. Documentation or tooltip can say “Use Maker for users who propose exception resolutions,” etc.

---

## Hierarchy summary

1. User list (table with filters, Add user).
2. Add user: email, name, role, tenant, LOB, password or invite.
3. Edit user: same fields + status (Active/Inactive).
4. No delete; deactivate only. All changes audited.

---

## References

- [User management PRD](../../product/user_management.md)
- [Authentication PRD](../../product/authentication.md), [Security and compliance](../../security_and_compliance.md)
- [Personas](../personas.md), [Admin configuration PRD](../../product/admin_configuration.md)
- [Audit logs PRD](../../product/audit_logs.md)
