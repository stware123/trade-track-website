# TradeTrack supplier and transfer register
Draft — 28 November 2026. Internal review; do not publish as an approved subprocessor list.

| Supplier/service | Status | Potential processing | Verification required |
|---|---|---|---|
| Supabase | Confirmed database, Auth, Storage and Edge Functions dependency | Workspace records, accounts, attachments, access logs and billing | Contracting entity, DPA, exact production region, backup locations, support access, onward subprocessors, transfer safeguards, retention and recovery commitments |
| GitHub | Confirmed source repository; verify website hosting | Source code, developer account information; website request logs if Pages is used | Actual hosting and deployment, contractual terms, access controls, log retention and processing locations; ensure no customer data or secrets in repositories |
| Resend | Proposed, not configured | Verification email, recipient address, transactional delivery metadata | Approval, DPA, verified sending domain, processing regions, onward suppliers, transfer terms, retention and tracking settings |
| CAPTCHA provider | Not selected/configured | Browser and network metadata, challenge results | Necessity, provider, DPA/role, transfers, cookies, accessibility and privacy disclosures |
| Browser push services | Application has push subscription records and push function; runtime use not verified | Endpoint, device metadata and notification content | Identify browser-specific providers, actual payloads, notification opt-in, transfers and retention |
| Bank | Standing order reconciliation proposed; provider not confirmed | Payment references, receipts, business payment records | Controller relationship, access and retention; do not collect unnecessary bank details |

## Supplier approval process
Record supplier legal entity, purpose, data types, controller/processor role, hosting and remote-access countries, contracts, transfer mechanism where required, security evidence, retention/deletion terms, incident contact, change notice and review date. Assess transfers and subprocessors before launch. Do not assume UK-only processing based on a hosting region alone. Maintain customer notification/objection process for subprocessor changes under the DPA.

## Evidence and blockers
Staging SQL was reachable and schema inspected. The project metadata lookup returned Project not found for the staging branch reference; exact hosting region and backup configuration remain unverified. No SMTP or CAPTCHA provider has been activated. No new supplier contract or expenditure authorised in this step.
