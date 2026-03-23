# Error and empty states catalog

Canonical list of error and empty states for UI copy and behavior. Aligns with [Error handling strategy](../engineering/error_handling_strategy.md). Use for consistent messaging across the product.

---

## 1. Validation errors (4xx)

| Context | User-facing message | Action |
|---------|---------------------|--------|
| **File validation failed** (format, columns) | “This file couldn’t be processed. [Details: e.g. Missing column ‘reference’]” | Show details in list or inline; “Upload a different file” or fix and retry. |
| **Invalid form (config, partner, rules)** | “[Field name]: [Specific error]” (e.g. “Rate must be between 0 and 100”) | Inline under field; do not clear form. |
| **Invalid state transition** (e.g. approve when not in “Resolution proposed”) | “This action isn’t allowed in the current state.” | Disable button or show toast; refresh state if needed. |
| **Duplicate / conflict** (e.g. idempotency key) | “A request with the same key was already processed.” | Do not retry same key; use new key or view existing result. |

---

## 2. Auth and permission errors

| Context | User-facing message | Action |
|---------|---------------------|--------|
| **Unauthorized (401)** | “Your session has expired. Please sign in again.” | Redirect to login; preserve intended URL for post-login redirect. |
| **Forbidden (403)** | “You don’t have permission to perform this action.” | Do not expose resource existence; offer “Go to dashboard” or “Contact admin”. |
| **Not found (404)** | “This [batch / exception / partner] wasn’t found or you don’t have access.” | Generic; link to list or dashboard. |

---

## 3. Server and network errors

| Context | User-facing message | Action |
|---------|---------------------|--------|
| **Server error (500)** | “Something went wrong. Please try again in a moment.” | Retry button; optional “Contact support” link. No stack trace. |
| **Service unavailable (503)** | “The service is temporarily unavailable. Please try again shortly.” | Retry with backoff; show Retry-After if provided. |
| **Network / timeout** | “The request didn’t complete. Check your connection and try again.” | Retry button. |

---

## 4. Empty states (no data)

| Screen / Component | Message | CTA / next step |
|--------------------|---------|------------------|
| **No batches** | “No batches yet.” | “Create batch” or “Upload file” (primary). |
| **No exceptions** (for batch) | “No exceptions in this batch.” | “View batch summary” or back to batch. |
| **No exceptions** (filtered list) | “No exceptions match your filters.” | “Clear filters” or “View all”. |
| **No ingestion history** | “No recent ingestions.” | “Upload file” or “Go to Batches”. |
| **No revenue data** (dashboard / CFO) | “No revenue data for the selected period.” | “Try a different date range or LOB” or “Learn how revenue is calculated”. |
| **No partners** | “No partners configured.” | “Add partner” (admin). |
| **No audit results** | “No audit events match your filters.” | “Try a broader date range or fewer filters.” |
| **No search results** | “No results for ‘[query]’.” | “Try different keywords” or “Clear search”. |

---

## 5. Loading and partial failure

| Context | User-facing message | Action |
|---------|---------------------|--------|
| **Loading** | Skeleton or spinner; no message, or “Loading…” for long ops. | — |
| **Partial load** (e.g. one widget failed) | “Some data couldn’t be loaded.” | Retry for that section; rest of page usable. |
| **Export in progress** | “Preparing your export… We’ll notify you when it’s ready.” | Poll or notification; download when ready. |

---

## 6. Consistency rules

- **Tone:** Neutral, helpful. Avoid blame (“You did…” → “This file…”).
- **Action:** Always offer next step (button or link) where possible.
- **Placement:** Inline for field errors; toast or banner for global/API errors; dedicated block for empty states with CTA.
- **Accessibility:** Announce errors to screen readers; use `aria-live` for dynamic messages. See [Accessibility](accessibility.md).

---

## References

- [Error handling strategy](../engineering/error_handling_strategy.md)
- [Accessibility](accessibility.md)
- [UI patterns](ui_patterns.md) (Notifications)
