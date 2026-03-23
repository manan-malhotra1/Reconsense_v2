# UI Patterns

## Collapsible lists and sections
- **Use:** Where lists or sections would otherwise clutter the screen (e.g. ingestion status, recent batches, exception list, audit log, config rule sets). Allow the user to **collapse** a list or section.
- **When collapsed:** Show **only a summary** of the collapsed items — e.g. count (“12 ingestions”), key metric (“3 failed”), or one-line summary (“Last: Partner A, 10:24 AM, Stored”). No full table or rows when collapsed.
- **When expanded:** Show the full list (table or cards) with sort, filter, pagination as needed. Toggle (chevron or “Expand”/“Collapse”) is visible and keyboard-accessible.
- **Default:** Sections can default to collapsed (e.g. “Revenue by partner” collapsed with summary “3 partners, $209k total”) or expanded based on importance; ingestion status and critical KPIs typically stay visible or expanded by default.
- **Accessibility:** Collapsed state announced to screen readers; expand/collapse focusable. See [Accessibility](accessibility.md).

## Tables
- Sortable columns
- Pagination
- Sticky headers
- **Optional:** Table inside a collapsible section with summary when collapsed (see above).

## Filters
- Multi-select filters
- Date range picker
- Search by reference

## Dashboards
- KPI cards
- Charts (trend, distribution)
- Drill-down capability

## Forms
- Inline validation
- Required fields clearly marked

## Modals
- Confirmation before critical actions
- Clear primary/secondary buttons

## Notifications
- Success messages
- Error alerts
- Retry prompts
