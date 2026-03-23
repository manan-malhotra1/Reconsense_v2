# Responsive and mobile

Approach to layout and behavior across viewport sizes. Use with [Design system](design_system.md) and wireframes.

---

## 1. Target viewports

| Breakpoint | Width (px) | Primary use |
|------------|------------|-------------|
| **Desktop** | ≥ 1280 | Primary: full dashboard, tables, config, audit. 12-column grid. |
| **Tablet** | 768 – 1279 | Same flows; condensed nav; tables may scroll horizontally or become card stacks. |
| **Mobile** | 320 – 767 | Simplified flows: dashboard summary, list-as-cards; key actions (view, propose, approve). Not all config or audit features required on mobile. |

---

## 2. Principles

- **Mobile-first optional:** Can design desktop first and adapt down, or mobile first. Ensure touch targets ≥ 44×44 px on mobile.
- **Content priority:** Most important info (ingestion status, exception count, revenue summary) visible without horizontal scroll. Secondary content (full table, all filters) can be behind “Show more” or drawer.
- **Touch:** Buttons and links large enough for touch; avoid hover-only actions on mobile (provide tap equivalent).
- **Performance:** Lazy load or paginate heavy data on small screens to keep load time acceptable.

---

## 3. Per-area behavior

| Area | Desktop | Tablet | Mobile |
|------|---------|--------|--------|
| **Nav** | Horizontal top nav; all items visible. | Collapsible menu (hamburger) or fewer items. | Hamburger or bottom nav (Dashboard, Exceptions, Profile). |
| **Dashboard** | 4-column KPI; ingestion table; revenue table; batch table. | 2×2 KPI; tables scroll or card list. | Single column; KPI stack; ingestion and batches as cards; “View report” for revenue. |
| **Exception list** | Full table with sort. | Table horizontal scroll or card per exception. | Card list; filter drawer; row tap → detail. |
| **Exception detail** | Side panel or full page with source/target side-by-side. | Full page; source/target stacked. | Full page; stacked; sticky “Propose” / “Approve” button. |
| **CFO dashboard** | Full filters + tables/charts. | Filters in drawer or collapsed; tables scroll. | Filters in drawer; summary cards; “Export” and “View by partner” link. |
| **Config (partner, rules, tolerance)** | Form with sections. | Same; full-width form. | Single column form; optional “Configure on desktop” for complex rule builder. |
| **Audit** | Full filters + table. | Filters collapse; table scroll. | Filters in drawer; compact table or card list; export. |

---

## 4. Layout and grid

- **Desktop:** 12-column grid; gutter 24px; max width optional (e.g. 1440px) with margin auto.
- **Tablet:** Same or 8-column; gutter 16px.
- **Mobile:** Single column or 4-column (e.g. 2×2 KPI); gutter 16px; padding 16px sides.

---

## 5. What we do not guarantee (MVP)

- **Full parity:** Every config flow (e.g. complex rule builder, slab editor) may be “best on desktop” with a simplified or “use desktop” message on small screens.
- **Native apps:** This doc covers responsive web only; native iOS/Android are out of scope unless stated elsewhere.

---

## References

- [Design system](design_system.md) (spacing, typography)
- [Wireframes](wireframes/README.md) (dashboard, exception, CFO)
- [UI patterns](ui_patterns.md)
