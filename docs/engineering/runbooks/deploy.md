# Runbook: Deploy

Standard deployment of ReconSense to a target environment (e.g. staging, production).

---

## Pre-deploy checklist

- [ ] Change approved (e.g. ticket, change request).
- [ ] Build and tests green in CI (unit, integration, e2e as applicable).
- [ ] Database migrations (if any) reviewed and backward-compatible or run in phase.
- [ ] Config and secrets for target env verified (no production secrets in code).
- [ ] Rollback plan known (see [Rollback](rollback.md)); previous version tag/image recorded.

---

## Steps (typical: Kubernetes + CI/CD)

1. **Tag release**  
   - Tag commit with version (e.g. `v1.2.3`) or use CI build number.  
   - Record in release notes what changed.

2. **Build and push images**  
   - CI builds backend and frontend images; push to registry with tag.  
   - Scan images for critical vulnerabilities; block deploy if policy fails.

3. **Run migrations (if any)**  
   - Run DB migrations against target DB (e.g. `kubectl run migration-job` or pipeline step).  
   - Verify migration success before proceeding.  
   - If migration is long-running, ensure backward compatibility with current app version.

4. **Deploy application**  
   - Update Kubernetes manifests (or Helm) with new image tags.  
   - Apply: `kubectl apply -f ...` or Helm upgrade.  
   - Prefer rolling update: new pods ready before old ones terminated.  
   - If using canary: route small % traffic first; then full cutover.

5. **Smoke checks**  
   - Health endpoint returns 200.  
   - Login and one critical path (e.g. list batches, open dashboard) succeeds.  
   - Check logs for errors in first 2–5 minutes.

6. **Post-deploy**  
   - Mark deployment complete in CI/tracking.  
   - Notify team in chat if production.  
   - Monitor error rate and latency for 15–30 minutes.

---

## Rollback

If deploy causes issues, follow [Rollback](rollback.md). Do not run new migrations that are not backward-compatible unless rollback plan accounts for it.

---

## References

- [Rollback](rollback.md)
- [Non-functional requirements](../non_functional_requirements.md)
