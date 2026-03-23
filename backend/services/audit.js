import { auditEvents, nextAuditId } from '../db/store.js'

/**
 * Appends an audit event to in-memory store. For production, persist to DB per docs/engineering.
 * @param {string} actorId - User or system identifier
 * @param {string} action - e.g. 'file_uploaded', 'exception_updated', 'batch_matching_run'
 * @param {string} entityType - 'file' | 'exception' | 'batch' | etc.
 * @param {string} entityId - Id of the entity
 * @param {object} [payload] - Optional extra data
 */
export function log(actorId, action, entityType, entityId, payload = {}) {
  const id = nextAuditId()
  const event = {
    id,
    tenantId: 't1',
    actorId,
    action,
    entityType,
    entityId,
    payload,
    createdAt: new Date().toISOString(),
  }
  auditEvents.set(id, event)
  return event
}
