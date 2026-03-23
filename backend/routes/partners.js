import { Router } from 'express'
import { partners } from '../db/store.js'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

router.get('/', (req, res) => {
  const list = [...partners.values()].filter((p) => p.tenantId === 't1')
  res.json({ partners: list })
})

router.get('/:id', (req, res) => {
  const partner = partners.get(req.params.id)
  if (!partner || partner.tenantId !== 't1') return res.status(404).json({ error: 'Partner not found' })
  res.json(partner)
})

router.post('/', (req, res) => {
  const { name, code, logoUrl, commissionDirection, commissionRules, lobIds, ingestionMethods, ingestionConfig } = req.body || {}
  if (!name) return res.status(400).json({ error: 'Name required' })
  const id = `p-${uuidv4().slice(0, 8)}`
  const partner = {
    id,
    tenantId: 't1',
    name,
    code: code || '',
    logoUrl: logoUrl || null,
    commissionDirection: commissionDirection || 'we_receive',
    commissionRules: commissionRules || { type: 'percent', value: 0 },
    lobIds: Array.isArray(lobIds) ? lobIds : [],
    ingestionMethods: Array.isArray(ingestionMethods) ? ingestionMethods : ['manual'],
    ingestionConfig: ingestionConfig && typeof ingestionConfig === 'object' ? ingestionConfig : {},
    createdAt: new Date().toISOString(),
  }
  partners.set(id, partner)
  res.status(201).json(partner)
})

router.put('/:id', (req, res) => {
  const partner = partners.get(req.params.id)
  if (!partner || partner.tenantId !== 't1') return res.status(404).json({ error: 'Partner not found' })
  const { name, code, logoUrl, commissionDirection, commissionRules, lobIds, ingestionMethods, ingestionConfig } = req.body || {}
  if (name !== undefined) partner.name = name
  if (code !== undefined) partner.code = code
  if (logoUrl !== undefined) partner.logoUrl = logoUrl || null
  if (commissionDirection !== undefined) partner.commissionDirection = commissionDirection
  if (commissionRules !== undefined) partner.commissionRules = commissionRules
  if (lobIds !== undefined) partner.lobIds = Array.isArray(lobIds) ? lobIds : (partner.lobIds || [])
  if (ingestionMethods !== undefined) partner.ingestionMethods = Array.isArray(ingestionMethods) ? ingestionMethods : (partner.ingestionMethods || ['manual'])
  if (ingestionConfig !== undefined) partner.ingestionConfig = ingestionConfig && typeof ingestionConfig === 'object' ? ingestionConfig : (partner.ingestionConfig || {})
  partner.updatedAt = new Date().toISOString()
  partners.set(partner.id, partner)
  res.json(partner)
})

router.delete('/:id', (req, res) => {
  const partner = partners.get(req.params.id)
  if (!partner || partner.tenantId !== 't1') return res.status(404).json({ error: 'Partner not found' })
  partners.delete(req.params.id)
  res.status(204).send()
})

export default router
