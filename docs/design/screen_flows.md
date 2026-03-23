# Screen Flows

## Main Flow

1. **Login** — User sees [Login](wireframes/login.md) screen. Chooses **login type:** Email + password **or** SSO; if MFA required, enters code. All personas use same login; role determines post-login experience. See [User management PRD](../product/user_management.md).
2. Dashboard
3. Select Recon Batch
4. View Recon Details
5. View Exceptions
6. Resolve Exception
7. View Reports

**User management (Admin):** Settings → Users → [List users](wireframes/user_management.md), Add user, Edit user (role, tenant, LOB). **User profile:** Any user → Profile from header → [User profile](wireframes/user_profile.md) (view info, change password, MFA).

## Ingestion Flow

**Supported ingestion types:** Manual upload, FTP, Email, Web crawling, API. Admin configures FTP/email/crawl/API sources; manual upload via UI.

1. **Obtain file** — Manual upload (UI) | FTP pull | Email (mailbox) | Web crawl | API push. **At manual upload:** User selects **partner**, **LOB** (from configured LOBs — admin configures in Settings → Lines of business), and recon type/side, then chooses file.
2. Validate File (ingestion status: validating → stored or failed)
3. Store File (partner, **LOB**, and recon type/side associated; source_type recorded)
4. Trigger Recon

**Ingestion status** (pending, validating, stored, failed) is visible on the [Dashboard](../product/dashboard.md). Lists/sections use [collapsible pattern](ui_patterns.md#collapsible-lists-and-sections) with summary when collapsed.

## Exception Flow

1. View Exception
2. Investigate
3. Propose Resolution
4. Approve (Checker)
5. Close

States and transitions follow [Exception workflow](../domain/exception_workflow.md).
