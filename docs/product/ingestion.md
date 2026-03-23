# Ingestion — PRD

## Goal

Accept reconciliation input from **multiple ingestion types** (manual upload, FTP, email, web crawling, API), validate and normalize it, and store it so the matching engine can run. **At ingestion, take partner and commission configuration** so files are associated with the correct partner and commission rules are available for revenue reports. Trigger or mark batch ready for matching when ingestion completes.

## Ingestion types (all in scope)

The system supports the following **ingestion sources**. Each can be configured per partner or per recon type where applicable; admin configures connectivity (e.g. FTP host, email mailbox, API endpoint, crawl URL).

| Type | Description | Notes |
|------|-------------|--------|
| **Manual upload** | User uploads a file via the UI (select **partner**, **LOB**, recon type/side, file). | **LOB selection** is required or optional per tenant; dropdown is populated from configured LOBs (see [Lines of business](lines_of_business.md) — LOB configuration UI). Supports CSV and other formats. |
| **FTP** | System connects to a configured FTP (or SFTP) location and pulls files on a schedule or on demand. | Admin configures host, credentials, path, schedule; files are validated and stored like manual uploads. |
| **Email** | System ingests files from a configured mailbox (e.g. partner sends reports by email; we poll or receive). | Admin configures mailbox, filters (subject, attachment type); attachments are extracted, validated, and stored. |
| **Web crawling** | System crawls or scrapes a configured URL / partner portal to obtain report files or data. | Admin configures URL, auth if needed, schedule; retrieved content is normalized and stored. |
| **API** | Partner or internal system pushes files (or record payloads) to a ReconSense ingestion API. | API endpoint(s) for push-based ingestion; same validation and storage pipeline; optional Idempotency-Key. |

- **Future (out of scope for MVP):** Direct database ingestion (read from partner DB); real-time streaming; parsing of fully unstructured documents.

## Scope

- **In scope:** All five ingestion types above. For each: validation (format, required columns, data types), normalization (e.g. date/time, decimals), storage (object store + metadata in DB). **Partner association:** each batch/file is linked to a **partner** (and optionally recon type + side). **LOB association:** at ingestion (manual upload and, where applicable, other types via config) the user or config selects a **LOB** so the batch/file is linked to that LOB; the **LOB dropdown is populated from the configured LOBs** (admin configures LOBs in Settings → Lines of business — see [Lines of business](lines_of_business.md)). Partner commission configuration is stored for [revenue reports](revenue_reports.md). **Ingestion status** is tracked per file (pending, validating, stored, failed) for [dashboard](dashboard.md) visibility. Association with a recon batch; “ingestion complete” state to trigger matching. Support for at least CSV; extensible for other formats. **Ingestion source** (manual | ftp | email | web_crawl | api) is recorded per file for reporting and filters.
- **Out of scope:** Real-time streaming; direct DB ingestion (future); parsing of unstructured documents (future).

## Key behaviors / acceptance criteria

- **Manual upload:** User selects **partner**, **LOB** (from configured LOBs — see LOB configuration UI below), and recon type/side (if applicable), chooses file, submits; file is validated and stored. Batch and file are associated with the selected LOB for reporting and filters. **FTP:** Admin configures FTP/SFTP source per partner or channel; system pulls files on schedule (or on-demand); same validation and storage. **Email:** Admin configures mailbox; system polls or receives; attachments are extracted, validated, stored. **Web crawling:** Admin configures URL/schedule; system retrieves content, normalizes to file/records, validates, stores. **API:** Caller posts file or payload to ingestion API (e.g. multipart or JSON); same validation and storage; Idempotency-Key supported for API and manual.
- User or system can submit a file via any of the five types; **partner** (and recon type/side where applicable) is selected or derived from config. Partner’s commission configuration is taken at ingestion and associated with the batch/file for revenue reporting.
- System validates and returns clear errors (e.g. missing column, invalid date). **Ingestion status** is updated: pending → validating → stored (or failed with validation_errors). Status is visible on the dashboard. **Ingestion source** (manual, ftp, email, web_crawl, api) is stored per file for filters and reporting.
- Valid files are stored; metadata (row count, status, storage path, partner_id, **source_type**) is recorded. Batch is updated to “ingested” or equivalent so matching can run.
- Idempotency: duplicate upload of same file/batch is handled (e.g. reject or overwrite by policy); API and manual support Idempotency-Key header.
- See [Data flow](../architecture/data_flow.md), [Data model](../data/data_models.md) (File / Ingestion, ReconBatch, Partner), [Partners & commission](partners_and_commission.md), [Revenue reports](revenue_reports.md).

## References

- **Architecture:** [Data flow](../architecture/data_flow.md), [Service architecture](../architecture/service_architecture.md) (Ingestion service).
- **Data model:** [File / Ingestion](../data/data_models.md#file--ingestion), [ReconBatch](../data/data_models.md#reconbatch), [LOB](../data/data_models.md#line-of-business-lob).
- **Design:** [Screen flows](../design/screen_flows.md) (Ingestion flow). **LOB at ingestion:** LOB selector on ingestion screen; options come from [LOB configuration](lines_of_business.md#lob-configuration-ui) (Settings → Lines of business).
