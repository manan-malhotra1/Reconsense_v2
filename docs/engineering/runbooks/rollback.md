# Runbook: Rollback

Revert to the previous known-good version after a bad deployment.

---

## When to rollback

- Critical errors (5xx spike, failed health checks).
- Data corruption or incorrect business logic (e.g. matching wrong).
- Security or compliance issue introduced by the release.
- Decision by on-call or change owner.

---

## Pre-rollback

- [ ] Identify previous good version (image tag or manifest).
- [ ] If DB migrations were run: confirm whether new version wrote data that old version cannot read. If yes, plan migration rollback or data fix before app rollback.
- [ ] Notify stakeholders if production.

---

## Steps (Kubernetes)

1. **Revert application to previous version**  
   - Update deployment to previous image tag:  
     `kubectl set image deployment/<name> <container>=<registry>/<image>:<previous-tag>`  
   - Or re-apply previous manifest from Git (e.g. `git checkout <previous-tag> && kubectl apply -f ...`).  
   - Rolling update will bring back old pods.

2. **Verify**  
   - Health and smoke checks pass.  
   - Error rate and latency return to normal in monitoring.

3. **Database migrations**  
   - If new version ran a migration that old version does not support, either:  
     - Run a down-migration (if available and safe), or  
     - Fix data and then roll back app.  
   - Prefer forward-compatible migrations so rollback does not require DB changes.

4. **Post-rollback**  
   - Document reason and timeline.  
   - Create post-incident item to fix the issue and re-release.  
   - Retire or fix the bad release (e.g. don’t redeploy same tag).

---

## References

- [Deploy](deploy.md)
- [Incident response](incident_response.md)
