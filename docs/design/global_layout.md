# Global layout

ReconSense uses a **fixed global layout** across all authenticated screens: **left sidebar** (navigation), **top bar** (context and actions), and **main content** area. This supports the three layers of experience: Operational, Financial, and Executive.

## Layout structure

```
┌─────────────────────────────────────────────────────────────────┐
│  SIDEBAR (left)     │  TOP BAR                                   │
│  - CFO Dashboard    │  LOB Selector | Date Range | Search | 🔔 👤 │
│  - Control Tower   ├─────────────────────────────────────────────┤
│  - Recon Jobs      │  MAIN CONTENT AREA                          │
│  - Exceptions      │  (page-specific: tables, cards, graphs)     │
│  - Transactions    │                                             │
│  - Settlement      │                                             │
│  - Revenue         │                                             │
│  - Reports         │                                             │
│  - Admin           │                                             │
└─────────────────────────────────────────────────────────────────┘
```

## Sidebar (left navigation)

- **Width:** Collapsible optional; default ~240px. Rounded right edge when main content uses card-style background.
- **Style (option A — dark):** Dark background (#1e293b / slate-800), light text; active item has subtle background and primary accent (e.g. green/teal left border or pill). Icons + labels. Search at top optional.
- **Style (option B — light):** Light background, dark text; active item with primary-light background and primary text. Matches “Recomaster”-style dashboards.
- **Items (order):**
  1. CFO Dashboard
  2. Control Tower
  3. Recon Jobs
  4. Exceptions
  5. Transactions
  6. Settlement
  7. Revenue
  8. Reports
  9. Admin
- **Active state:** Current route highlighted (background + optional vertical bar or left border).
- **Hierarchy:** Optional section headers (e.g. “Recon Tools”) and nested items with indentation and chevrons.

## Top bar

- **Height:** ~56–64px. Border-bottom or subtle shadow to separate from content.
- **Background:** White or neutral-surface.
- **Left:** Optional breadcrumb or page title context.
- **Right (order):**
  1. **LOB Selector** — Dropdown “All” or selected LOB. Drives filters across the app.
  2. **Date range** — “Today” / “Last 7 days” / Custom. Dropdown or picker.
  3. **Search** — Global search (e.g. Txn ID / Ref). Icon + placeholder; expands or opens panel on focus.
  4. **Notifications** — Bell icon; badge if unread.
  5. **User profile** — Avatar or initial + dropdown (Profile, Sign out).
- **Styling:** Use `.select-modern` for dropdowns; search with icon in a rounded field. Consistent with [Design system](design_system.md).

## Main content area

- **Background:** Light gray (#f8fafc) so white content cards “float” with shadow; or full white with subtle dividers.
- **Max width:** Optional max-w-7xl for readability; or full width for data-heavy tables.
- **Padding:** 24px (6) gutter. Cards and tables use [Design system](design_system.md) tokens (rounded-xl, shadow-card).

## End-to-end flow (navigation)

```
CFO Dashboard (strategic)
    → Control Tower (daily monitoring)
        → Recon Jobs (execution)
            → Exception Queue (problem detection)
                → Transaction / Graph (investigation)
                    → Resolution → Settlement → Revenue
```

## References

- [Screens index](wireframes/screens_index.md) — route map and screen summaries.
- Layout and styling follow the design system; see `design/design_system.md` for tokens and components.
- Reference UIs: dark sidebar + white card (Briefs-style); teal/green primary + KPI cards (Recomaster-style).
