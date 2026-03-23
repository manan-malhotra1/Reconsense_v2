# Design System

ReconSense uses a **modern enterprise** design language inspired by clean, data-dense dashboards (e.g. SAP Fiori–style): light theme, compact typography, clear hierarchy, and minimal visual noise so the UI is easy on the eyes.

## Principles

- **Data-first UI** — Content and KPIs lead; chrome stays subtle.
- **Clarity over complexity** — Clear hierarchy, consistent spacing, no clutter.
- **Compact but readable** — Smaller base font and tight line-heights for density without sacrificing legibility.
- **Layered surfaces** — Light gray page background with white cards and soft shadows for depth.

## Layout (global)

- **Sidebar (left):** Primary navigation. Dark (e.g. slate-800) for contrast; active item with primary background.
- **Top bar:** LOB, date range, search, notifications, profile. White/neutral; minimal height.
- **Main content:** Light cool-gray background (`#F5F6F7`) so white cards “float”; generous padding (e.g. 24px). Optional max width (e.g. `max-w-7xl`).

## Colors

| Token    | Hex / usage |
|----------|-------------|
| **Primary** | `#0A6ED1` — Links, primary buttons, active nav, chart accents. Hover: `#0854A0`. |
| **Success** | `#107E3E` — Matched, approved, positive trend. |
| **Error**   | `#BB0000` — Validation, failed, negative. |
| **Warning** | `#E9730C` — Pending, attention. |
| **Neutral text** | `#32363A` — Primary body and headings. |
| **Neutral muted** | `#6A6D70` — Labels, captions, “as of” dates. |
| **Border**  | `#D9DADB` — Card borders, dividers. |
| **Background** | `#F5F6F7` — Page background (cool gray). |
| **Surface** | `#FFFFFF` — Cards, panels, inputs. |

Use light tints for semantic backgrounds (e.g. `success-light`, `error-light`) so status stays subtle.

## Typography

**Goal:** Compact scale with strong hierarchy so KPIs stand out and body/labels don’t feel large.

| Token   | Size (approx) | Line height | Weight   | Use |
|---------|----------------|-------------|----------|-----|
| **xs**  | 12px           | 1.125rem   | Regular  | Captions, table metadata, “as of” dates |
| **sm**  | 13px           | 1.25rem    | Regular  | Table cells, secondary text |
| **base**| 14px           | 1.375rem   | Regular  | Body (default) |
| **lg**  | 16px           | 1.5rem     | Regular  | Lead paragraph |
| **xl**  | 18px           | 1.5rem     | Semibold | Section titles |
| **2xl** | 20px           | 1.5rem     | Semibold | Page subtitles |
| **3xl** | 24px           | 1.75rem    | Bold     | Page title (H1) |
| **display** | 28px       | 2rem       | Bold     | Hero KPI numbers |

- **Headings:** H1 → `text-3xl` or `text-display`, H2 → `text-2xl`, H3 → `text-xl`. Semibold or bold.
- **Body:** Default `text-base` (14px). Use `text-sm` for dense tables and secondary content.
- **Labels / axis:** `text-xs` + `text-neutral-muted` (or `.text-label`).
- **KPI values:** `.text-kpi` or `text-2xl font-bold` for big numbers.
- **Font stack:** Inter, system-ui, -apple-system, Segoe UI, sans-serif.

## Spacing and radius

- **Card radius:** `rounded-lg` (6–8px). Avoid large radius for a crisp, enterprise look.
- **Gaps:** 16–24px between cards/sections; 12–16px inside cards.
- **Component padding:** Buttons ~8px vertical / 14px horizontal; cards 16px; tables 10px 16px per cell.

## Shadows

- **Cards:** Very soft, diffused — e.g. `0 0 0 1px rgb(0 0 0 / 0.04), 0 2px 4px rgb(0 0 0 / 0.04)`.
- **Hover:** Slightly stronger shadow for lift.
- **Inputs:** Subtle border-like shadow, not heavy.

## Components (implementation)

Implemented in Tailwind + `src/index.css`:

- **Cards:** `.card`, `.card-elevated`, `.card-kpi` — white, `rounded-lg`, soft shadow, optional left accent.
- **Buttons:** `.btn-primary`, `.btn-secondary`, `.btn-ghost` — compact padding, `rounded-lg`.
- **Form controls:** `.input-modern`, `.select-modern` — small radius, light shadow, clear focus ring.
- **Typography:** `.text-kpi`, `.text-section-title`, `.text-label` for hierarchy.
- **Filters:** `.filter-pill`, `.filter-pill-active`, `.filter-pill-inactive`.
- **Badges:** `.badge`, `.badge-success`, `.badge-warning`, `.badge-error`, `.badge-primary`, `.badge-muted`.
- **Tables:** `.table-wrap`, `.table-modern` — compact cells, faint dividers, soft header.

Use these classes for consistency; avoid ad-hoc borders and flat buttons where a component class exists.

## Interaction

- Clear primary CTAs; secondary actions subtle.
- Inline validation and error messages.
- Loading states for async actions.

## Accessibility

- Contrast: body and labels meet minimum 4.5:1 (or 3:1 for large text) per WCAG.
- Focus visible on interactive elements (ring/outline).
