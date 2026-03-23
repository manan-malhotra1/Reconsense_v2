# Config flows

Screen flows and UX for configuration: **recon types**, partner setup (including commission rules), matching rules, and tolerance. A **system admin / configuration user** configures these so the operational view is seamless (correct recon type names, side labels, partner assignment). See [Admin configuration PRD](../product/admin_configuration.md).

---

## 1. Recon types (admin)

**Goal:** Define reconciliation types (e.g. Sasai Remit B2C, Remittance hub, Billers – wallet & bill payments) with number of sides (2 or 3), labels per side, and partner assignment. So dashboard, ingestion, and reports show business-meaningful names and sides.

### Flow

1. **Entry:** Admin goes to **Recon types** (Settings). List of recon types with name, code, # sides.
2. **Create / Edit:** Click "Add recon type" or a row. Form:
   - **Name** (required), e.g. "LOB Sasai Remit B2C", "Remittance hub", "Billers for wallet and bill payments".
   - **Code** (optional), e.g. "B2C", "HUB", "BILLERS".
   - **Number of sides:** 2 or 3.
   - **Side definitions:** For each side, **key** (e.g. collection, system, payout) and **label** (e.g. "Collection Reports", "Transaction (system)", "Payout reports"). For 3-way remittance: "Upstream partners", "Sasai Remit hub transactions (system)", "Downstream". For 2-way billers: "Internal wallets transactions", "Biller files / reports".
   - **Default LOB** (optional): Link to an LOB.
3. **Assign partners to sides:** In recon type edit or in Partner edit: select recon type and side (e.g. Partner A → Sasai Remit B2C → Payout reports). So when user uploads or creates a batch for this recon type, they see the right partners per side.
4. **Save:** Validate (at least one side per side_definitions; keys unique). Success message.
5. **Result:** Batches and ingestion for this recon type show the configured name and side labels; filters and dropdowns use recon type and sides.

### Wireframe (hierarchy)

- **Page:** Recon types list. "Add recon type" | Row: Name, Code, # sides, Actions (Edit, Assign partners).
- **Form:** Name, Code, Number of sides, Side definitions (key + label per side), Default LOB. "Save" / "Cancel".
- **Assign partners:** Modal or section: list partners; for each, select side (or "Not assigned"). Save.

### References

- [Recon types PRD](../product/recon_types.md), [Admin configuration](../product/admin_configuration.md).

---

## 2. Partner setup (including commission)

**Goal:** Create or edit a partner; set commission direction (we pay / we receive) and commission rules (fixed % or slabs).

### Flow

1. **Entry:** Admin goes to **Partners** (nav or Settings → Partners). List of partners with name, code, commission direction.
2. **Create / Edit:** Click “Add partner” or a row. Form:
   - **Name** (required), **Code** (optional).
   - **Commission direction:** Radio or select — “We pay commission” / “We receive commission”.
   - **Commission rules:** Choose “Fixed rate” or “Slabs”.
     - **Fixed:** Single field “Rate (%)” (e.g. 1). Optional: “Apply to amount field” (e.g. transaction amount, net).
     - **Slabs:** Add rows: Min amount, Max amount, Rate (%). Example: 0–1000 → 1%, 1000–5000 → 0.8%, 5000+ → 0.6%. Validation: non-overlapping tiers, non-negative rates.
3. **Save:** Validate; on success return to list or show “Partner saved.” Errors inline (e.g. “Rate must be between 0 and 100”).
4. **Optional:** “Test with sample amount” — input amount, show computed commission (preview).

### Wireframe (hierarchy)

- **Page:** Partner list (table: Name, Code, Commission direction, Actions [Edit]).
- **Form page/modal:** Title “Add partner” / “Edit Partner X”. Sections: Basic info | Commission. Primary CTA “Save”; secondary “Cancel”.

---

## 3. Matching rules config

**Goal:** Define the ordered list of rules (exact, contains, multi-field) and which fields they use.

### Flow

1. **Entry:** Admin goes to **Matching rules** (Settings or Config). May be per tenant or per “config set” that batches reference.
2. **List:** Existing rule set(s) with name; “Create” or “Edit”.
3. **Edit rule set:** Name. **Ordered list of rules.** Each rule:
   - **Type:** Exact match | Contains match | Multi-field match.
   - **Field(s):** Source field, target field (e.g. reference, amount). Optional: dropdown from detected or configured columns.
   - **Options:** Trim whitespace, case sensitive (for exact/contains).
   - For multi-field: add multiple conditions; all must match (and optional “amount within tolerance” linking to tolerance config).
4. **Order:** Drag-and-drop or up/down to set priority. First matching rule wins.
5. **Save:** Validate (e.g. at least one rule; valid field names). Success message; stay or return to list.
6. **Optional:** “Detect fields” from sample file — suggest reference/amount columns for user to confirm.

### Wireframe (hierarchy)

- **Page:** Rule set list. “Add rule set” | Row: Name, # rules, Actions.
- **Rule set editor:** Title. Name input. Reorderable list of rule cards; each card: Type, Fields, Options, Remove. “Add rule” button. “Save” / “Cancel”.

---

## 4. Tolerance config

**Goal:** Set absolute and/or percentage tolerance per amount field (e.g. gross 1%, fee 0.01 absolute).

### Flow

1. **Entry:** Admin goes to **Tolerance** (Settings or Config). May be global or per rule set / batch type.
2. **Form or list:** One or more “tolerance rows” per amount field (e.g. “Transaction amount”, “Fee”).
   - **Field:** Which amount field this applies to.
   - **Absolute:** Optional number (e.g. 0.01).
   - **Percentage:** Optional number (e.g. 1).
   - At least one of absolute or percentage required per field.
3. **Save:** Validate (non-negative, sensible ranges). Success message.
4. **Help text:** Short explanation: “Amounts within this tolerance count as a match.” Link to [Tolerance logic](../domain/tolerance_logic.md) in docs.

### Wireframe (hierarchy)

- **Page:** “Tolerance settings”. Section per amount field or single section “Default tolerance” with field, absolute, percentage. “Save” / “Cancel”.

---

## 5. LOB (line of business) — UI to configure LOB

**Goal:** Provide a **UI to configure LOBs** so that admin can create and edit lines of business. Configured LOBs are then available for **LOB selection at ingestion** (manual upload), batch creation, and dashboard/report filters. Ensures a single source of truth for LOB names and seamless assignment during ingestion.

### Flow

1. **Entry:** Admin goes to **Settings → Lines of business** (or Config → LOBs). **List view:** All LOBs with Name, Code, Actions (Edit). “Add LOB” button.
2. **Create LOB:** Click “Add LOB”. Form: **Name** (required), **Code** (optional). Validate (name non-empty; code unique if provided). Save → success message; return to list or stay.
3. **Edit LOB:** Click Edit on a row. Same form; update Name and/or Code. Save.
4. **Usage:** Configured LOBs appear in the **LOB dropdown on the ingestion screen** (manual upload), in batch creation, and in dashboard/report filters. Users select from this list at ingestion; no ad-hoc LOB creation during upload.
5. **Deletion (optional):** Soft delete or “Deactivate” if no batches reference the LOB; otherwise block with clear message.

### Wireframe (hierarchy)

- **Page:** “Lines of business” — LOB list (table: Name, Code, Actions [Edit]). “Add LOB” primary button.
- **Form (modal or inline):** “Add LOB” / “Edit LOB [name]”. Field: Name (required). Field: Code (optional). Buttons: “Save” (primary), “Cancel”. Inline validation errors.
- **Ingestion screen:** Includes **LOB** dropdown (populated from this list); user selects LOB when uploading a file. See [Ingestion PRD](../product/ingestion.md) and [Lines of business PRD](../product/lines_of_business.md).

### References

- [Lines of business PRD](../product/lines_of_business.md), [Ingestion PRD](../product/ingestion.md) (LOB selection at ingestion), [Admin configuration](../product/admin_configuration.md).

---

## 6. Users (Admin) — user management

**Goal:** Admin can manage users for **all personas** (Operations, Maker, Checker, CFO, Admin, Auditor) by assigning **roles** (Admin, Maker, Checker, Viewer, CFO). Same **login screen** supports all **login types** (email/password, SSO, MFA).

### Flow

1. **Entry:** Admin goes to **Settings → Users**. List of users (email, name, role, tenant, LOB access, status).
2. **Add user:** “Add user” → Form: Email, Display name, **Role** (Admin | Maker | Checker | Viewer | CFO), Tenant, LOB access (all or restrict). Set password or “Send invite”. Save.
3. **Edit user:** Click row or “Edit” → Update role, LOB access, or Deactivate. Save. All changes audited.
4. **Login (all users):** Single [Login](wireframes/login.md) screen: Email + Password **or** “Sign in with SSO”; if MFA required, MFA step. All personas use this; role determines post-login screens.
5. **Profile:** Any user → Profile from header → View info, Change password (if email/password), Manage MFA. See [User profile](wireframes/user_profile.md).

### References

- [User management PRD](../product/user_management.md), [Authentication PRD](../product/authentication.md), [Login wireframe](wireframes/login.md), [User management wireframe](wireframes/user_management.md), [User profile wireframe](wireframes/user_profile.md).

---

## Navigation and placement

- **Settings or Config** area in main nav (Admin only). Sub-nav or cards: **Recon types** | Partners | Lines of business | Matching rules | Tolerance | **Users** | Audit.
- Breadcrumb: Settings → Partners → Edit “Partner A”.
- Consistent pattern: List → Create/Edit form → Save → feedback. Inline validation; no multi-step wizard unless necessary.

---

## References

- [Recon types PRD](../product/recon_types.md)
- [Partners & commission PRD](../product/partners_and_commission.md)
- [Lines of business PRD](../product/lines_of_business.md) (LOB configuration UI; LOB selection at ingestion)
- [Matching rules PRD](../product/matching_rules.md)
- [Tolerance matching PRD](../product/tolerance_matching.md)
- [Ingestion PRD](../product/ingestion.md) (LOB selection at ingestion)
- [Domain: matching rules](../domain/matching_rules.md), [tolerance logic](../domain/tolerance_logic.md)
- [Wireframes](wireframes/README.md) (config screens can be added there)
