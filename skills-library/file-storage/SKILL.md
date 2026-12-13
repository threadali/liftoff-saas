---
name: file-storage
description: Handle uploads, downloads and generated files securely - object storage layout per tenant, signed URLs, size/type validation, malware scanning, image/document processing, quotas, exports, retention and deletion. Use for avatars, attachments, imports, exports, invoices, media or any user-provided or generated file.
---
# File storage

User files are the easiest way to leak data across tenants and to get attacked. Private by default,
tenant in the key, authorization before every link, validation before every use.

## Procedure
1. **List file types and flows**: who uploads what (avatar, attachment, import, logo), sizes, volumes,
   who may read, how long to keep, whether files must be previewable, shared by link, or downloadable only.
2. **Layout**: `<env>/<tenant-id>/<resource>/<random-id>`; never user-supplied names or paths in keys;
   store the original filename as metadata only (`references/layout-and-uploads.md`).
3. **Upload path**: direct-to-storage with a short-lived, size-limited, content-type-limited signed
   upload; confirm server-side afterwards (size, sniffed type, checksum) before the file is marked usable.
   Small files may go through the app with strict limits.
4. **Validate**: allow-list types; sniff content (do not trust the client MIME or extension); reject
   executables and active content unless needed; limit dimensions and pixels for images; limit archive
   expansion for zip imports.
5. **Process asynchronously**: malware scan, image resize and metadata stripping, document conversion,
   thumbnails, virus-safe previews - in jobs (`background-jobs`), never in the request.
6. **Serve safely**: private by default; downloads via short-lived signed URLs or a proxy endpoint after an
   authorization check (`access-control`); correct `Content-Type`, `Content-Disposition`, `nosniff`;
   user content on a separate origin/domain from the app (`references/security-and-serving.md`).
7. **Quotas and entitlements**: per-tenant storage and file-size limits tied to the plan (`billing-subscriptions`);
   show usage; enforce at upload start and confirmation.
8. **Exports and generated files**: built in a job, stored temporarily, expiring link, audit-logged, tenant-scoped.
9. **Lifecycle**: retention rules, lifecycle policies for temp files, delete on tenant/user deletion
   (`compliance-privacy`), orphan cleanup, backup and versioning decisions (`references/lifecycle-and-tests.md`).
10. **Test** with cross-tenant and hostile-file cases (same file).

## Questions for the user (with defaults)
- "What files will people upload, and how big?" Default: images and PDFs up to 10 MB; larger on request with chunked upload.
- "Should files be viewable by anyone with a link?" Default: no; private with expiring links; public only for
  explicitly published assets (logos, public pages).
- "How long do we keep files after cancellation?" Default: 30 days, then delete, with an export offered first.
- "Do customers' files need virus scanning?" Default: yes for anything shared between users or downloaded by others.

## Done when
- A user can upload, see progress, preview/download and delete a file; limits and errors are clear.
- Tenant A cannot read, list, overwrite or delete tenant B's file, by id, key guess or signed link tampering.
- Hostile files (wrong type, giant, polyglot, path trick) are rejected or neutralised.
- Expired links fail; deletion removes object, derivatives, search entries and thumbnails.
- Quotas enforced and displayed; exports expire.

## Load more
- `references/layout-and-uploads.md`: key design, signed upload flows, chunked/resumable, metadata table, three-stack code, provider selection questions.
- `references/security-and-serving.md`: validation, scanning, image/document processing, serving, separate origin, headers, abuse cases.
- `references/lifecycle-and-tests.md`: quotas, retention, deletion, exports, backups, cost, test list and pitfalls.
- Related: `tenancy-architect`, `access-control`, `compliance-privacy`, `performance-scaling`.
