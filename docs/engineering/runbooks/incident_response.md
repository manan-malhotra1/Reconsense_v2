# Runbook: Incident response

Detect, triage, mitigate, and communicate during an incident. For security-specific incidents (e.g. breach), follow security policy and [Security and compliance](../../security_and_compliance.md).

---

## 1. Detection

- **Monitoring alerts:** Error rate, latency (p95/p99), dependency failures, queue depth.  
- **User reports:** Support channel, status page.  
- **On-call:** Paged per alerting rules. Check dashboards and logs.

---

## 2. Triage

- **Severity (example):**  
  - **P1 / Critical:** Service down or major feature broken; data loss or security impact.  
  - **P2 / High:** Significant degradation; workaround exists.  
  - **P3 / Medium:** Minor degradation or single-tenant issue.  
- **Scope:** Which tenants, which components (API, matching, ingestion, DB)?  
- **Impact:** Who is affected and what can’t they do?  
- Assign incident lead; start timeline (when detected, when mitigated, when resolved).

---

## 3. Mitigation

- **Restore service first** where possible: rollback (see [Rollback](rollback.md)), scale up, restart, failover, or disable feature flag.  
- **Contain:** If security (e.g. abuse), block or isolate; revoke credentials if needed.  
- **Preserve evidence:** Logs, metrics, and screenshots for post-incident. Do not destroy evidence.  
- **Communicate:** Update status page and internal channel (e.g. “Investigating API errors; ETA for update in 15 min”).  
- Escalate to next tier or security team per severity and type.

---

## 4. Resolution

- Root cause fixed or workaround in place; monitoring green.  
- Mark incident resolved; send final update (e.g. “Resolved: cause X; we did Y”).  
- Schedule post-incident review for P1/P2.

---

## 5. Post-incident

- **Post-incident review (blameless):** What happened, what we did, what we’ll do to prevent or detect faster.  
- **Actions:** Fix root cause, improve runbooks, add alerts or tests.  
- **Document:** Incident log (date, severity, cause, resolution, actions).  
- If data breach or regulatory impact, follow [Security and compliance](../../security_and_compliance.md) and legal notification requirements.

---

## Contacts and tools

- Maintain **on-call roster** and escalation path (e.g. PagerDuty, Opsgenie).  
- **Status page:** Update during incident; post-mortem link after.  
- **Chat channel:** Dedicated incident channel; avoid mixing with general noise.

---

## References

- [Rollback](rollback.md)
- [Disaster recovery](disaster_recovery.md)
- [Security and compliance](../../security_and_compliance.md)
- [Error handling strategy](../error_handling_strategy.md)
