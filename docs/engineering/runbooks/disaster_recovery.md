# Runbook: Disaster recovery (DR)

Restore ReconSense service after a major failure of the primary region or data center. Aligns with [Non-functional requirements](../non_functional_requirements.md) (RTO ≤ 4 h, RPO ≤ 1 h).

---

## 1. Scope and assumptions

- **DR scenario:** Primary region/DC unavailable (e.g. cloud region failure, prolonged outage).  
- **Goal:** Bring up service in secondary region from backups and/or replicated data.  
- **RPO:** Max 1 hour data loss — backups or replication at least hourly.  
- **RTO:** Max 4 hours to restore service — practice and document to meet this.

---

## 2. Prerequisites

- **Secondary region:** Infrastructure (compute, DB, storage, network) provisioned via IaC (e.g. Terraform). Can be “cold” (no running app) or “warm” (standby).  
- **Data:**  
  - **Database:** Backups in cross-region storage; or continuous replication (e.g. read replica in DR region, or DB provider cross-region replica).  
  - **Object storage (files):** Replicated to DR region or restored from backup.  
  - **Secrets:** Available in DR region (secrets manager replicated or restored).  
- **DNS / traffic:** Ability to point traffic to DR region (e.g. Route53, global LB).  
- **Runbook and contacts:** This doc; DR drill at least annually.

---

## 3. DR procedure (high level)

1. **Declare DR**  
   - Incident lead or management declares DR.  
   - Notify stakeholders; update status page (“Major outage; activating DR”).

2. **Bring up infrastructure in DR region**  
   - If cold: run Terraform (or equivalent) for DR env.  
   - Ensure DB, object storage, Redis, Kafka (if used) are available in DR.

3. **Restore data**  
   - **DB:** Restore from latest backup (or promote replica). If backup is point-in-time, accept RPO (e.g. up to 1 hour loss).  
   - **Files:** Restore from replicated bucket or backup.  
   - **Secrets:** Ensure DR region has current secrets.

4. **Deploy application**  
   - Deploy application to DR region (same version as last production or known-good).  
   - Config and env point to DR DB and services.  
   - Run any migrations if DB was restored from older backup.

5. **Smoke test**  
   - Health checks, login, critical path (dashboard, one batch, one report).  
   - Verify data consistency (e.g. recent batches visible).

6. **Cut over traffic**  
   - Update DNS or load balancer to send traffic to DR region.  
   - Monitor errors and latency.  
   - Communicate (“Service restored in DR; we are monitoring”).

7. **Post-DR**  
   - When primary is back, plan repatriation (optional) or keep DR as new primary.  
   - Post-incident review; update runbook and backups if needed.

---

## 4. Data recovery details

- **PostgreSQL:** Use provider backup (e.g. RDS snapshot) or PITR. Restore to DR instance. Document restore command and expected RPO.  
- **Object storage:** Cross-region replication (e.g. S3 CRR) or restore from backup.  
- **Redis/Kafka:** Recreate or restore from snapshot if needed; document per stack.

---

## 5. DR drill

- At least **annually:** Simulate DR (e.g. restore DB and app in DR; do not cut production traffic).  
- Record time to restore; compare to RTO. Update runbook and automation from learnings.

---

## References

- [Non-functional requirements](../non_functional_requirements.md) (RTO, RPO)
- [Deploy](deploy.md)
- [Incident response](incident_response.md)
