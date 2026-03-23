# Wireframes

Text-based wireframes and layout hierarchy for key screens. Use these to implement consistent layout and information hierarchy. For high-fidelity mocks, use Figma or similar and link from here.

---

## Index

**Full screen list:** See [Screens index](screens_index.md) for all ReconSense screens (Control Tower, Recon Jobs, Exceptions, Transactions, Settlement, Revenue, CFO Dashboard, Admin, etc.) and route map. The route map in the screens index is aligned with the current app (e.g. Control Tower at `/`, Settlement at `/settlement`, CFO Dashboard at `/cfo-dashboard`; Admin redirects to Settings).

| Screen | Doc | Purpose |
|--------|-----|---------|
| [Login](login.md) | All login types | Email/password, SSO, MFA — single login for all personas |
| [User management](user_management.md) | Admin only | List users, Add user, Edit user (role, tenant, LOB) |
| [User profile](user_profile.md) | Any user | View profile, change password, manage MFA |
| [Control Tower](control_tower.md) | Operational entry | KPIs, LOB breakdown, partner flow, alerts, CTAs to Recon Jobs / Exceptions |
| [Dashboard](dashboard.md) | Legacy / reuse | Ingestion status, KPIs, batches, revenue (used inside Control Tower) |
| [Exception list & detail](exception_resolution.md) | Exception workflow | List, filters, detail view, propose/approve |
| [CFO dashboard](cfo_dashboard.md) | CFO view | Revenue by LOB and partner, filters |
| [Settlement](settlement.md) | Financial | Partner/LOB settlement; Payable, Receivable, Net; Generate/Export |
| Config (partner, rules, tolerance) | See [Config flows](../config_flows.md) | Partner setup, matching rules, tolerance |

---

## Conventions

- **Above the fold:** Most important info visible without scroll on 1440×900 or 1280×720.
- **Hierarchy:** Section titles (H2), then cards/tables; primary CTA prominent.
- **Grid:** 12-column or 4-column card grid; consistent gutter (e.g. 24px).
- **Data density:** Tables and lists paginated; default page size 20.
- **Collapsible lists:** Where a list or table would clutter the UI, use a **collapsible section**. When collapsed, show only a **summary** (e.g. count, key metric, last item); when expanded, show full content. See [UI patterns — Collapsible lists](../ui_patterns.md#collapsible-lists-and-sections).
