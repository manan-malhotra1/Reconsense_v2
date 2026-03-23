# Admin configuration — PRD

## Goal

Enable **system admin / configuration users** to configure **recon types**, **partners**, **LOBs**, **matching rules**, and **tolerance** so that the operational view is **seamless**: correct names (e.g. "Sasai Remit B2C", "Remittance hub", "Billers – wallet & bill payments"), correct data sources/sides (Collection Reports, System, Payout reports; Upstream, Hub, Downstream; Internal wallets, Biller files), and correct partner assignment. No hard-coded labels; everything is configurable.

---

## Scope

- **In scope:** A single **Settings / Configuration** area (role-gated: Admin) where the configuration user can:
  1. **Recon types** — Create and edit recon types (name, code, 2-way or 3-way, labels per side). Assign partners to recon type and side. See [Recon types](recon_types.md).
  2. **Partners** — Create and edit partners (name, code, commission direction and rules). Optionally associate partner with recon type(s) and side(s). See [Partners & commission](partners_and_commission.md).
  3. **Lines of business (LOB)** — **UI to configure LOBs:** Settings → Lines of business. List LOBs; Add LOB / Edit LOB (Name required, Code optional). Configured LOBs populate the **LOB selection at ingestion** (manual upload), batch creation, and dashboard/report filters. Optionally link default recon types to LOB. See [Lines of business](lines_of_business.md).
  4. **Matching rules** — Create and edit rule sets (per recon type or shared). See [Matching rules](matching_rules.md).
  5. **Tolerance** — Configure tolerance per recon type or global. See [Tolerance matching](tolerance_matching.md).
  6. **Users** — List users; Add user; Edit user (email, display name, **role** — Admin, Maker, Checker, Viewer, CFO — tenant, **LOB access**). Deactivate user. Covers all personas via role assignment. See [User management](user_management.md) and [Login / user wireframes](../design/wireframes/login.md).
- **Out of scope:** End-user self-service tenant provisioning; approval workflow for config changes (audit only).

---

## Seamless view

- Once recon types are configured (e.g. "Sasai Remit B2C" with sides "Collection Reports", "Transaction (system)", "Payout reports"), **dashboard, ingestion, batches, and reports** display these names and sides. Users selecting a recon type see the configured labels, not generic "Source/Target".
- Partners appear in dropdowns and filters by recon type and side (e.g. "Payout partners" for Sasai Remit B2C). Commission reports can break down by side (collections vs payouts; upstream vs downstream) when so configured.
- **Configuration user** can set up the three reference recon types (Sasai Remit B2C, Remittance hub, Billers for wallet and bill payments) and any others; **operational users** see only the configured structure.

---

## Key behaviors / acceptance criteria

- Only users with **Admin** (or equivalent configuration) role can access Settings / Configuration. See [Security and compliance](../security_and_compliance.md) (RBAC).
- All config changes are **audited** (who changed what, when). See [Audit logs](audit_logs.md).
- Config is **tenant-scoped**; no cross-tenant visibility.
- UI: Single entry point (e.g. Settings in nav) with sub-sections or cards: **Recon types** | Partners | LOBs | Matching rules | Tolerance | Users | Audit. See [Config flows](../design/config_flows.md).

---

## References

- [Recon types](recon_types.md)
- [Partners & commission](partners_and_commission.md)
- [Lines of business](lines_of_business.md)
- [Matching rules](matching_rules.md)
- [Tolerance matching](tolerance_matching.md)
- [User management](user_management.md)
- [Config flows](../design/config_flows.md)
- [Security and compliance](../security_and_compliance.md) (RBAC)
