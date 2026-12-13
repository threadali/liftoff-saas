# Layout and upload flows

## Storage choices (verify products live via `stack-selector`)
Object storage (S3-compatible or equivalent) is the default for files. Local disk only for single-server
prototypes. Databases for tiny blobs only. Questions per provider: regions and residency, egress and
request pricing (egress often dominates), signed upload/download support, lifecycle rules, versioning,
object lock, encryption, access logging, max object size, multipart support, compatibility with the S3 API
(portability). Record choices with date and source.

## Key and metadata design
```
object key:  prod/{tenant_id}/{resource}/{yyyy}/{random_id}        e.g. prod/t_123/attachments/2026/9f2c...
derivatives: prod/{tenant_id}/{resource}/{yyyy}/{random_id}/thumb_256.webp
```
- Random id (128-bit) not derived from user input; no original filename in the key.
- Environment prefix or separate buckets per environment; separate bucket (or prefix + policy) for public assets.
- Metadata table is the source of truth:
```
file(id, tenant_id, owner_id, resource_type, resource_id, key, original_name, content_type_sniffed,
     size_bytes, sha256, status[pending|scanning|ready|rejected|deleted], visibility[private|public],
     created_at, scanned_at, deleted_at)
UNIQUE (tenant_id, id)       INDEX (tenant_id, resource_type, resource_id)
```
- The file row is created at upload start with `pending`; only `ready` files can be served or attached.
- Authorization is by the row (tenant, owner, resource permission), not by guessing the key.

## Direct upload flow (recommended for anything over a few MB)
1. Client asks `POST /files/uploads` with name, declared size, declared type, resource it belongs to.
2. Server checks permission, plan quota, size and type allow-list; creates the `pending` row and key.
3. Server returns a signed upload (URL or form) valid for minutes, restricted to that key, max size and content type.
4. Client uploads directly to storage with progress shown.
5. Client (or a storage event) calls `POST /files/{id}/complete`; the server fetches object metadata,
   verifies size and checksum, sniffs the type from bytes, enqueues scan/processing, sets `scanning`.
6. Job finishes: `ready` or `rejected` with a plain reason; user is notified in the UI.
Pending rows older than a day are purged by a cleanup job along with their objects.

```ts
// TypeScript, illustrative: issue a restricted signed upload through the storage SDK of your choice
const key = `${env}/${tenantId}/attachments/${year}/${randomId()}`;
await db.file.create({ id, tenantId, key, status: 'pending', declaredSize });
return storage.signUpload({ key, maxBytes: 10_000_000, contentType: allowed[type], expiresInSec: 300 });
```
```python
# Django, illustrative: server-side check on completion
head = storage.head(file.key)
if head.size > MAX or head.size != file.declared_size: file.reject("size"); return
kind = sniff(storage.read_range(file.key, 0, 4096))
if kind not in ALLOWED: file.reject("type"); return
scan_file.delay(file.id)
```
```php
// Laravel, illustrative: temporary upload URL via the filesystem disk abstraction, then confirm
$url = Storage::disk('private')->temporaryUploadUrl($key, now()->addMinutes(5), ['ContentType' => $mime]);
```
Check the chosen SDK for exact names and options; these snippets show the shape only.

## Small uploads through the app
Cap body size at the proxy and the framework, stream to storage (do not buffer large bodies in memory),
write to a temp path outside the web root, use a generated name, then move to storage and delete the temp.

## Large and resumable uploads
Multipart or chunked uploads with per-part signed URLs; resumable by part number; complete call
assembles; abort cleanup rule for incomplete uploads (lifecycle policy). Verify the final size and checksum.

## Imports
CSV or spreadsheet import: upload the file, create an import job, parse in a worker with row limits and
schema validation, collect row errors into a downloadable report, apply in batches, show progress. Never
execute macros or formulas; neutralise formula injection (leading `=`, `+`, `-`, `@`) in exports.

## Downloads
`GET /files/{id}/download` authorizes then redirects to a short-lived signed URL (or streams through the app
for small files and audit needs). Links are never the permanent storage URL. Link lifetime minutes, not days.

## Public assets
Logos or published images: separate public bucket or prefix, content-addressed names, served via CDN with
long cache; no private data ever written there; the database says which are public; changing visibility
copies the object, it does not flip a bucket-wide setting.

## UX requirements
Progress bar, cancel, retry, drag and drop, clear errors ("This file is 14 MB; the limit is 10 MB"),
accessible controls, thumbnails for images, filename shown as typed (escaped), usage vs quota shown.
