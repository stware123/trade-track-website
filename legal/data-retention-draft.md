# TradeTrack data retention and exit schedule
Draft — 28 November 2026. Proposed durations below are review targets, not deployed deletion policies.

## Observed functionality
Staging schema contains company_settings.data_retention_days and admin UI defaults to 2,555 days, minimum 30. Existing retention review screen explicitly says it does not delete anything and reviews loaded company records; full-company and review CSV export controls exist but completeness and runtime behaviour are not verified. Do not promise automatic deletion or complete export on this evidence.

| Dataset | Proposed review/retention basis | Handling |
|---|---|---|
| Workspace jobs, customers, assignments, quotes, costs, invoices, timesheets and reviews | Customer's documented schedule; statutory obligations and legal holds | Customer-controlled review/export; authorised return/deletion on instruction |
| Job photos, receipts and storage metadata | Same purpose-based schedule as associated record, shorter where appropriate | Delete object and metadata consistently; verify orphan cleanup |
| Job/time-entry location coordinates, accuracy and geofence events | Review after 90 days; retain only where necessary for dispute, payroll or agreed purpose | Assess proportionality and separate raw location from essential time records; no automatic purge yet |
| Company/job messages | Proposed 12-month review, customer-specific exceptions | Soft deletion is not erasure; verify physical deletion and dependencies |
| Profiles, memberships, auth accounts and push subscriptions | Active relationship; review inactive access promptly | Revoke access on departure; do not delete shared identities or required records indiscriminately |
| Unverified registrations and expired test allowlist | Proposed 30-day review; allowlist expiry immediately blocks activation | Confirm Auth account cleanup procedure and safe handling of existing memberships |
| Trial registration anti-abuse identifiers | Proposed 12-month review, necessity assessment | Current normalised email stored in private table; evaluate minimisation and purpose-limited retention |
| Legal acceptance and subscription audit | Proposed six-year review following end of contract, subject to legal advice | Restrict access; preserve evidence where justified; review identifiers and embedded before/after data |
| TradeTrack subscription invoices and receipts | Proposed six-year accounting review, verify applicable UK tax rules | Preserve statutory records separately from customer workspaces |
| Application activity and rate-limit records | Proposed 90-day activity / 30-day rate-limit review | Minimise identifiers; verify actual operational requirements |
| Notification queue and delivery metadata | Proposed 90-day post-terminal review | Preserve unresolved and incident-related records; no provider retention verified |
| Commercial analytics | Retain aggregate metrics where needed; review identifiable company observations annually | Separate aggregate reporting from identifiable records |
| Backups and disaster recovery copies | Provider-specific verified schedule, currently unknown | Restrict access; document expiry and reapply deletion instructions following restore |

## Account closure and deletion workflow
1. Verify requester's authority, tenant, scope and legal holds.
2. Revoke access where appropriate, preserve authorised export access during agreed exit window; proposed 30 days subject to agreement and actual functionality.
3. Produce and validate export against database and storage inventory; exclude unrelated tenants and provider secrets. Transfer securely.
4. Obtain documented deletion/return instruction. Map dependent rows, storage objects and shared identities. Preserve legally required billing records with restricted access.
5. Test deletion in staging with synthetic data, transaction/rollback where possible and object reconciliation. Never run blanket production deletes.
6. Record completion, exceptions, backup expiry and recipient confirmation. Do not claim erasure before verified completion.

## Employee location and privacy
Jobs include latitude/longitude; time entries include latitude/longitude, accuracy, location status, away minutes and timer events. Confirm actual device/background collection, user controls and access before deployment. Customer must assess necessity, transparency, lawful basis and DPIA requirements. TradeTrack should provide configuration and deletion controls; no fixed location deletion promise until tested.

## Recovery evidence required
Verify production database backup frequency, retention, point-in-time recovery availability, separate object-storage recovery, encryption, restore permissions and provider region. Test representative restore in an isolated environment; agree recovery time and recovery point objectives only after measurement. Record results and escalation owner.

## Approval gate
Confirm business identity, legal basis and statutory periods, actual supplier settings, customer exit period, export completeness, deletion implementation, backup expiry and operational responsibility. No retention jobs or destructive actions authorised by this draft.
