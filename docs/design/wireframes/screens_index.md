# ReconSense screens index

Production-grade screen list and wireframe references. Use for React page layout, API contracts, and backend service structure.

## Route map

Routes match the implemented app. Control Tower is the default landing page (`/`). Admin nav item redirects to Settings.

| Route | Screen | Layer |
|-------|--------|--------|
| `/cfo-dashboard` | CFO Dashboard | Executive |
| `/` | Control Tower (default) | Operational |
| `/recon-jobs` | Recon Jobs (Batches) | Operational |
| `/recon-jobs/:batchId` | Batch detail / Recon Result | Operational |
| `/exceptions` | Exception Queue | Operational |
| `/exceptions/:exceptionId` | Exception detail / Investigation | Operational |
| `/transactions` | Transactions | Operational |
| `/bulk-resolution` | Bulk Resolution | Operational |
| `/settlement` | Settlement | Financial |
| `/approvals` | Approvals (Maker-Checker) | Operational |
| `/revenue` | Revenue Dashboard | Financial |
| `/reports` | Reports | Financial |
| `/admin` | Redirects to `/settings` (Admin Configuration) | Admin |
| `/ingestion` | File Ingestion Monitor | Operational |
| `/recon-profiles/new` | Recon Profile Creation (multi-step) | Admin |

## Screen summaries

### 1. Global layout
- **Sidebar:** CFO Dashboard, Control Tower, Recon Jobs, Exceptions, Transactions, Settlement, Revenue, Reports, Admin.
- **Top bar:** LOB Selector, Date Range, Search, Notifications, User Profile.
- **Main:** Page content. See [Global layout](../../global_layout.md).

### 2. Control Tower
- **Header:** Title “Control Tower”.
- **Filters:** LOB, Date, Currency.
- **Summary cards:** Total Transactions, Matched, Exceptions Count, Total Volume, Revenue at Risk.
- **LOB breakdown table:** LOB | Transactions | Exceptions | Volume | Status.
- **Partner flow panel:** Upstream → Platform → Downstream; Partner | Txn Count | Failure % | Status.
- **Alerts panel:** Alert Type | Message | Severity | Timestamp; [View Details].
- **Exception summary:** Missing Upstream, Missing Downstream, Amount Mismatch, Duplicate.
- **CTAs:** [View Recon Jobs], [View Exceptions].
- **Wireframe:** [control_tower.md](control_tower.md).

### 3. Recon Profile Creation (multi-step)
- **Step 1 — Basic info:** Profile Name, LOB, Currency, Settlement Cycle. [Next] [Cancel].
- **Step 2 — Data sources:** Table Source | Type | Direction | Ingestion | Status. [Add Source] modal: Source Name, Type, Direction, Ingestion, File Frequency, Pattern.
- **Step 3 — Field mapping:** Source fields ↔ Platform fields; [Auto Map] [Save Mapping].
- **Step 4 — Matching rules:** Primary/secondary keys, tolerance (amount, time), rule builder. [Finish].
- **Wireframe:** Recon profile creation flow — see [Config flows](../../config_flows.md); detailed wireframe TBD.

### 4. Recon Jobs (Batches)
- **Filters:** Date range, LOB, Status.
- **Table:** Batch ID | Partner | LOB | Run Time | Status | Exceptions.
- **Row actions:** [View Details], [Re-run].
- **CTA:** [Run New Job] or ingestion-driven.
- **Wireframe:** Structure matches Batches list; detailed wireframe TBD. See [Recon batch PRD](../../product/recon_batch.md).

### 5. Recon Result
- **Header:** Profile name, Date.
- **Summary:** Total Records, Matched, Exceptions, Match %.
- **Breakdown:** Missing Upstream/Downstream, Amount Mismatch, Duplicate.
- **Filter tabs:** [All] [Matched] [Exceptions].
- **Table:** Txn ID | Amount | Upstream | Platform | Downstream | Status.
- **CTA:** [View Exceptions].

### 6. File Ingestion Monitor
- **Table:** Source | LOB | Method | Status | Last Received | Records.
- **Status:** Received, Missing, Failed.
- **Actions:** [Upload File], [Retry Fetch].

### 7. Exception Queue
- **Filters:** LOB, Partner, Type, Amount range.
- **Table:** Exception ID | Type | Txn ID | Amount | Partner | Status.
- **Bulk actions:** [Resolve], [Retry], [Assign].
- **Row action:** [Investigate].
- **Wireframe:** [exception_resolution.md](exception_resolution.md).

### 8. Transaction Investigation / Exception detail
- **Header:** Txn ID or Exception ID, LOB, Status.
- **Journey graph:** For 3-way recon, **three nodes** (e.g. Upstream, Platform, Downstream) and **three record sections** — not only source and target. For 2-way, two nodes and two record blocks.
- **Record blocks:** One per side (labels from recon type); Ref, Amount, Status, other fields.
- **Flow view:** Upstream → Platform → Downstream.
- **Timeline:** Timestamp | Event | System.
- **Actions:** [Retry Payout], [Raise Dispute], [Mark Resolved]; or [Propose resolution], [Approve]/[Reject] for exceptions.

### 9. Graph Explorer
- **Graph panel:** Nodes (Upstream, Platform, Downstream); edges (flow); Green = Matched, Red = Missing, Yellow = Mismatch. **Three nodes/records for 3-way recon.**
- **Detail panel:** Selected node Ref ID, Amount, Timestamp (one panel per side when three sides).
- **Actions:** [Zoom], [Expand].

### 10. Bulk Resolution
- **Selected:** Number of exceptions.
- **Action type:** Ignore, Retry, Resolve.
- **Input:** Reason [text].
- **CTA:** [Submit].

### 11. Settlement
- **Filters:** LOB, Date, Currency.
- **Table:** Partner | LOB | Direction | Volume | Commission | Net.
- **Summary:** Total Payable, Total Receivable, Net Settlement.
- **Actions:** [Generate Settlement], [Export].
- **Wireframe:** [settlement.md](settlement.md).

### 12. Approvals (Maker-Checker)
- **Table:** Action | Txn ID | Amount | Requested By | Status.
- **Actions:** [Approve], [Reject].

### 13. Revenue Dashboard
- **Summary:** Volume, Upstream Cost, Downstream Revenue, Net Margin.
- **Breakdown:** By LOB, Partner, Corridor.
- **Charts:** Revenue Trend, Partner Contribution.

### 14. CFO Dashboard
- **Top metrics:** Total Revenue, Revenue Collected, Revenue Paid, Net Profit.
- **LOB breakdown:** LOB | Revenue | Cost | Net.
- **Drilldown:** LOB → Partner → Channel.
- **Revenue flow:** Source (Customer Fees, Commissions); Expense (Upstream payouts, Processing fees).
- **Charts:** Monthly Trend, Top Partners.
- **Wireframe:** [cfo_dashboard.md](cfo_dashboard.md).

### 15. Admin Configuration
- **Sections:** Users, Roles, LOB Management, Recon Profiles, Commission Rules.
- **LOB config:** LOB Name, Description.
- **Commission rules:** Partner, Type (Flat / %), Rate, Currency.

## Reusable components

- **Table** — Sortable, paginated; optional bulk selection and floating action bar.
- **FilterBar** — LOB, Date, filters button (opens popover/panel); Sort dropdown.
- **SummaryCards** — KPI cards with optional progress/chart.
- **GraphView** — Upstream → Platform → Downstream with status colors.
- **RuleBuilder** — Matching rules / tolerance UI.

## References

- [Global layout](../global_layout.md)
- [Design system](../design_system.md)
- [Exception resolution](exception_resolution.md), [CFO dashboard](cfo_dashboard.md), [Settlement](settlement.md)
