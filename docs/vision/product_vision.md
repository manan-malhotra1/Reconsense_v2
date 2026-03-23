# Product Vision — ReconSense

## Vision Statement

To build an enterprise-grade reconciliation intelligence platform that transforms fragmented financial data into reliable, auditable, and actionable insights through automation, intelligent matching, and governed workflows.

---

## Mission

Enable organizations to:

- Reconcile transactions faster and more accurately
- Reduce manual effort and operational risk
- Gain real-time visibility into financial operations
- Build trust in financial data across systems and partners

---

## Core Principles

### 1. Automation First
Minimize manual intervention across ingestion, matching, and exception handling.

---

### 2. Intelligence Driven
Use intelligent detection to:
- Identify matching fields
- Detect relevant amount columns
- Optimize matching accuracy

---

### 3. Configurable & Flexible
Allow organizations to:
- Define **Lines of Business (LOB)** (e.g. Sasai Remit B2C, Remittance hub, Billers – wallet & bill payments) with 2-way or 3-way structure and named sides (Collection Reports, System, Payout reports; Upstream, Hub, Downstream; etc.) so the view is seamless
- Assign **partners** to LOB and sides; define **matching rules** and **tolerance** per LOB
- Configure partner names, commission (collections vs payouts; upstream vs downstream), and adapt to different partner formats — all via **system admin / configuration user**

---

### 4. Governance & Control
Ensure:
- Maker-checker workflows
- Audit logs for all actions
- Compliance-ready data trails

---

### 5. Data-Centric Design
Treat reconciliation as a structured data problem:
- Unified data models
- Standardized processing pipelines
- Consistent metadata handling

---

### 6. Scalable Architecture

Support:
- High transaction volumes
- Multi-tenant environments
- SaaS and on-premise deployments

---

### 7. Seamless Integration

Integrate with:
- External partners
- Internal financial systems
- Future data sources (e.g., columnar databases)

---

## Product Capabilities

ReconSense will provide:

### 1. Multi-Source Ingestion
- **Manual upload** — UI upload; select partner, recon type/side, file
- **FTP / SFTP** — Configured pull from partner FTP; schedule or on-demand
- **Email** — Mailbox ingestion; extract attachments, validate, store
- **Web crawling** — Configured URL/portal crawl; retrieve and normalize reports
- **API** — Push-based ingestion via API (file or payload); Idempotency-Key supported
- Future: direct database ingestion

---

### 2. Intelligent Matching Engine
- External reference-based matching
- Contains-based matching
- Automatic field detection
- Multi-field and adaptive matching

---

### 3. Exception Management
- Automated exception detection
- Structured workflows
- **Maker-checker resolution** (maker proposes; checker approves/rejects)
- **Graph-based exception resolution** (multi-record chains/networks, e.g. one-to-many, many-to-many)
- **Bulk exception resolution** (bulk propose, bulk approve with policy)
- Exception tracking and visibility

---

### 4. Reconciliation Orchestration
- ReconBatch lifecycle management
- State tracking
- Retry mechanisms

---

### 5. Reporting & Dashboarding
- Match rate, exception counts, batch status
- **Ingestion status** visible on dashboard (per-file and per-batch: pending, validating, stored, failed)
- **Reconciliation by line of business (LOB)** — view and filter by LOB so revenue can be seen separately per business line
- **Revenue reports** generated **after** reconciliation and exception handling; **per partner** with **commission rules** (we pay vs we receive; fixed % or slabs) configured at partner file ingestion
- **Automatic revenue calculation** from reconciled (matched) files, aggregated by LOB and **by partner**; displayed on Dashboard and **CFO dashboard**
- **CFO dashboard** — revenue numbers, **revenue per partner**, and reconciliation health with filters (LOB, date range, partner) for leadership
- Operational insights and drill-down

---

### 6. Audit & Compliance
- Full audit logs
- User activity tracking
- Reconciliation traceability

---

## North Star

> **100% visibility and control over financial reconciliation processes with minimal manual intervention.**

---

## Long-Term Vision

ReconSense will evolve from a reconciliation tool into a **financial intelligence platform**, enabling:

- Predictive anomaly detection
- Automated root cause analysis
- AI-driven reporting and insights
- Strategic financial decision support