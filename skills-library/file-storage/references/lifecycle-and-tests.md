# File lifecycle, quotas, exports, tests

## Quotas and entitlements
Per tenant: total bytes, per-file max, file count (optional), allowed types by plan. Maintain a usage
counter updated transactionally on `ready` and `deleted` (with a nightly recount job to repair drift).
Check at upload start (reserve) and at completion (commit); release reservations when a pending upload
expires. Show usage and the limit in settings; at 80 and 100 percent show warnings with an upgrade path;
over-quota behaviour is decided (block uploads, keep reads). See `billing-subscriptions`.

## Retention and deletion
| Event | Action |
|---|---|
| User deletes a file | Soft delete the row; remove object and derivatives after a short undo window (for example 30 days) or immediately if the product says so |
| Parent resource deleted | Cascade to files via job; verify no orphans |
| Tenant cancels | Grace period, export offered, then purge all prefixes under the tenant |
| Tenant deletion request | Purge objects, derivatives, previews, search entries, caches, CDN entries; write a receipt |
| Versioned buckets | Lifecycle rule to remove old versions and delete markers on schedule; state in the privacy text that backups age out |
| Temporary files | Lifecycle rule (for example 1-7 days) for exports, pending uploads, conversion scratch |
Purge jobs are idempotent, tenant-scoped and have a dry-run mode. Coordinate retention periods with `compliance-privacy`.

## Exports and generated files
Job produces the file under `exports/{tenant_id}/...`, status row for the user, notification when ready,
expiring signed link (hours to days), single owner or permission-gated access, audit entry, auto-delete.
Large exports stream and are split. Exports go through the same scoped data path, never a raw dump.
Beware spreadsheet formula injection in CSV/XLSX: prefix risky cells so they stay text.

## Backups and versioning
Decide per bucket: versioning on (protects against accidental deletes, costs space), cross-region
replication (residency implications), object lock for legal hold. Test restoring a deleted file. Keep the
metadata table in the database backups consistent with the object store (restore both or reconcile).

## Cost model
Storage per GB-month, requests, egress, processing compute, scanning. Estimate per tenant at launch and
at 10x; verify prices live with date and source. Cheap wins: lifecycle rules, derivatives sized sensibly,
CDN for public assets, cache headers, deleting temp files, compressing exports.

## Test checklist
Isolation
1. Tenant A requests the download of B's file id -> 404; with A's session and B's key -> denied.
2. Signed URL for A's file with the key swapped to B's -> storage rejects (signature mismatch).
3. Attach B's file id to A's record -> rejected.
4. Listing and search return only A's files; counts do not leak.
5. Export for A contains no B file or row; derivative paths carry the tenant prefix.
Validation and hostile files
6. Wrong extension with real type mismatch, oversize file, empty file, double extension -> rejected cleanly.
7. SVG with script, HTML upload, polyglot image -> served as attachment, sanitised or rejected.
8. Zip with `../` entry, symlink, or huge expansion -> rejected; image bomb dimensions -> rejected.
9. EICAR-style test file (a harmless standard test string) -> scanned and rejected, never `ready`.
10. Client lies about content type; the sniffed type wins.
Lifecycle
11. Expired signed URL fails; the same file gets a fresh link after re-authorization.
12. Pending upload never completed is cleaned up with its object.
13. Delete removes object, derivatives, row and search entry; orphan finder returns zero.
14. Quota: upload beyond the limit is blocked with `reason: plan_limit`; usage counter equals recount after concurrent uploads.
15. Tenant deletion purge removes everything under the prefix and writes a receipt.
Use fake storage (in-memory or a local S3-compatible emulator) in tests; no real buckets.

## Pitfalls
- Using `public-read` "just to make it work".
- Trusting the filename extension or `Content-Type` header for decisions.
- Generating a permanent URL and storing it in the database instead of the key.
- Processing images in the request thread and timing out on large files.
- Forgetting deletion of derivatives, search indexes and CDN caches.
- Buffering whole uploads in memory.
- One shared bucket policy so broad that a bug exposes everything; use prefix-scoped policies and separate buckets for public content.
- No monitoring of egress, so one tenant's hotlinking becomes the bill.
