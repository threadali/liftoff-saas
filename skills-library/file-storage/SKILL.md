---
name: file-storage
description: Handle uploads, downloads and generated files securely - object storage layout per tenant, signed URLs, size/type validation, scanning, image processing, quotas and retention. Use for avatars, attachments, imports, exports or any user files.
---
# File storage

- Keys: `<env>/<tenant-id>/<resource>/<random-id>` — never user-supplied paths or names in keys.
- Upload directly to object storage via short-lived, size-limited signed URLs; confirm server-side
  after upload. Never trust client MIME; sniff content; allowlist types.
- Private by default; downloads via short-lived signed URLs after an authorization check.
- Scan untrusted uploads for malware before they are served or processed (async job).
- Strip metadata from images; process (resize/convert) in jobs, not request path.
- Quotas per tenant tied to entitlements; show usage.
- Exports: generated in a job, stored temporarily, expiring link, audit-logged.
- Deletion: on tenant/user deletion, purge files per retention policy (compliance-privacy).
- Serve user content from a separate domain/origin to avoid script injection on the app origin.
