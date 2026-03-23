# Error handling and idempotency strategy

Single reference for how ReconSense handles errors, retries, and idempotency across API, services, and user-facing messaging. Complements [Architecture](architecture/data_flow.md) and [Coding guidelines](engineering/coding_guidelines.md).

---

## 1. Principles

- **Fail fast:** Validate input at the boundary; return 4xx with clear message. Do not persist invalid state.
- **Explicit errors:** Every error path is handled (logged, returned, or rethrown). No swallowed exceptions.
- **User-facing:** API and UI return actionable messages (e.g. "Reference column missing in file") without exposing internals (no stack traces to client in production).
- **Idempotency:** State-changing operations that can be retried (e.g. file upload, run matching) support idempotency keys or deterministic behavior so duplicate requests do not create duplicate side effects.

---

## 2. HTTP and API errors

### Status codes

| Code | Use |
|------|-----|
| **200** | Success (GET, or state change with body returned). |
| **201** | Created (e.g. batch created, file uploaded). |
| **204** | Success, no body (e.g. delete, some updates). |
| **400** | Bad request — validation failed, malformed body, or business rule (e.g. invalid transition). Body: `{ "code": "...", "message": "...", "details": {} }`. |
| **401** | Unauthenticated — missing or invalid token. No body required; client should re-auth. |
| **403** | Forbidden — authenticated but not authorized (e.g. wrong role, wrong tenant). Body optional with code/message. |
| **404** | Not found — resource does not exist or tenant has no access. |
| **409** | Conflict — state conflict (e.g. batch already in "matching"; duplicate idempotency key with different body). |
| **422** | Unprocessable entity — semantic validation failed (e.g. file format invalid, rule config invalid). Body: code, message, details (e.g. field errors). |
| **429** | Too many requests — rate limited. Retry-After when applicable. |
| **500** | Internal server error — unexpected failure. Log full context; return generic message to client. |
| **503** | Service unavailable — overloaded or dependency down. Retry-After when applicable. |

### Error response shape (JSON)

```json
{
  "code": "VALIDATION_FAILED",
  "message": "Human-readable summary.",
  "details": {
    "field": "optional field or list of errors"
  },
  "request_id": "optional for support correlation"
}
```

- **code:** Stable machine-readable code (e.g. `VALIDATION_FAILED`, `BATCH_ALREADY_RUNNING`, `INVALID_STATE_TRANSITION`). Clients can branch on code.
- **message:** Safe to show in UI. No secrets, no stack traces.
- **details:** Optional; validation errors, conflicting resource id, etc.

---

## 3. Idempotency

### When to use

- **File upload / ingestion:** Client sends `Idempotency-Key: <key>` (e.g. UUID). Same key + same body → return original response (201 + same resource). Same key + different body → 409 Conflict.
- **Run matching:** For a given batch, "run matching" is idempotent: re-run overwrites/replaces match and exception results for that batch. No idempotency key required if request is deterministic (batch_id in path). If triggered by event, use idempotency key per event.
- **Exception resolution (propose/approve/close):** Transition is keyed by exception id + action. Duplicate "approve" for same exception + version can return 200 with current state (no-op) or 409 if version mismatch. Design: one transition per (exception, action, version).

### Key rules

- Idempotency keys are optional unless specified for an endpoint. When required, key is in header `Idempotency-Key`; store key + response for a TTL (e.g. 24 hours).
- For financial consistency: duplicate submission of same logical action must not double-apply (e.g. double approval). Use version/ETag or state checks.

---

## 4. Retries and timeouts

- **Client retries:** Retry on 5xx and 429 with exponential backoff. Do not retry 4xx (except 429). Honor Retry-After when present.
- **Server-side:** Outgoing calls (DB, storage, Kafka) use bounded retries and timeouts. After max retries, fail request and return 503 or 500; log for investigation.
- **Background jobs:** Matching, report generation: retry with backoff (e.g. 3 attempts). On final failure, mark batch/report as failed and record error; alert if configured.

---

## 5. User-facing error and empty states

- **Validation (file, config):** Return 400/422 with `code` and `message`; UI shows inline or toast with message. List field errors in `details` for form display.
- **Not found:** 404; UI shows "Not found" or "This batch no longer exists" with navigation back.
- **Forbidden:** 403; UI shows "You don't have permission" and does not expose resource existence when appropriate.
- **Server error:** 500/503; UI shows generic "Something went wrong. Please try again." and optional support link. Do not show stack trace.
- **Empty states:** No data (e.g. no batches, no exceptions) → dedicated empty state copy and CTA per [Error and empty states](design/error_and_empty_states.md).

---

## 6. Logging and monitoring

- **Log:** Every 4xx/5xx with request_id, user/tenant (if auth), endpoint, code, and message. 5xx: log exception and stack server-side only.
- **Metrics:** Count errors by code and endpoint; alert on 5xx rate and dependency failures.
- **Tracing:** Request_id propagated; use for support and incident investigation.

---

## References

- [Data flow](architecture/data_flow.md) (idempotency for ingestion, matching)
- [Coding guidelines](engineering/coding_guidelines.md) (error handling)
- [Error and empty states](design/error_and_empty_states.md) (UI catalog)
